from datetime import datetime, timedelta, timezone
from uuid import uuid4

from app.services.database import get_connection, utc_now_iso
from app.services.session_memory import get_recent_messages


def _format_time_ago(iso_timestamp: str) -> str:
    """Convert an ISO UTC timestamp into a compact relative label."""
    try:
        created = datetime.fromisoformat(iso_timestamp)
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        seconds = max(0, int((datetime.now(timezone.utc) - created).total_seconds()))
        if seconds < 60:
            return "just now"
        if seconds < 3600:
            return f"{seconds // 60}m ago"
        if seconds < 86400:
            return f"{seconds // 3600}h ago"
        return f"{seconds // 86400}d ago"
    except ValueError:
        return "recently"


def _build_daily_trend(conn, days: int, company_id: str | None = None) -> list[dict]:
    """Return a zero-filled daily query series formatted for frontend charts."""
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=days - 1)
    start_iso = datetime.combine(start_date, datetime.min.time(), tzinfo=timezone.utc).isoformat()

    if company_id:
        rows = conn.execute(
            """
            SELECT DATE(created_at) AS day, COUNT(*) AS count
            FROM query_logs
            WHERE company_id = ? AND created_at >= ?
            GROUP BY DATE(created_at)
            """,
            (company_id, start_iso),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT DATE(created_at) AS day, COUNT(*) AS count
            FROM query_logs
            WHERE created_at >= ?
            GROUP BY DATE(created_at)
            """,
            (start_iso,),
        ).fetchall()

    counts_by_day = {row["day"]: row["count"] for row in rows}
    series = []
    for offset in range(days):
        day_obj = start_date + timedelta(days=offset)
        day_key = day_obj.isoformat()
        series.append({
            "date": day_obj.strftime("%b %d"),
            "queries": counts_by_day.get(day_key, 0),
        })
    return series


def get_company_analytics(company_id: str) -> dict:
    """Aggregate live metrics, trends, and knowledge gaps for one company."""
    conn = get_connection()
    try:
        summary = conn.execute(
            """
            SELECT
                COUNT(*) AS total_queries,
                COALESCE(SUM(was_answered), 0) AS grounded_queries,
                COALESCE(AVG(latency_ms), 0) AS avg_latency_ms
            FROM query_logs
            WHERE company_id = ?
            """,
            (company_id,),
        ).fetchone()

        total_queries = summary["total_queries"]
        grounded_queries = summary["grounded_queries"]
        unanswered_count = total_queries - grounded_queries
        grounded_rate = (
            round((grounded_queries / total_queries) * 100, 1)
            if total_queries > 0
            else 0.0
        )

        open_tickets = conn.execute(
            """
            SELECT COUNT(*) AS count
            FROM support_tickets
            WHERE company_id = ? AND status = 'open'
            """,
            (company_id,),
        ).fetchone()["count"]

        recent_rows = conn.execute(
            """
            SELECT
                id,
                question,
                rewritten_question,
                top_rerank_score,
                was_answered,
                latency_ms,
                created_at
            FROM query_logs
            WHERE company_id = ?
            ORDER BY id DESC
            LIMIT 10
            """,
            (company_id,),
        ).fetchall()

        recent_queries = [
            {
                "id": row["id"],
                "question": row["question"],
                "rewritten_question": row["rewritten_question"],
                "top_rerank_score": row["top_rerank_score"],
                "grounded": bool(row["was_answered"]),
                "latency_ms": row["latency_ms"],
                "created_at": row["created_at"],
                "timeAgo": _format_time_ago(row["created_at"]),
            }
            for row in recent_rows
        ]

        gap_rows = conn.execute(
            """
            SELECT
                question,
                COUNT(*) AS ask_count,
                MAX(created_at) AS last_asked
            FROM query_logs
            WHERE company_id = ? AND was_answered = 0
            GROUP BY LOWER(TRIM(question))
            ORDER BY ask_count DESC, last_asked DESC
            LIMIT 8
            """,
            (company_id,),
        ).fetchall()

        knowledge_gaps = [
            {
                "question": row["question"],
                "count": row["ask_count"],
                "last_asked": row["last_asked"],
                "timeAgo": _format_time_ago(row["last_asked"]),
            }
            for row in gap_rows
        ]

        return {
            "company_id": company_id,
            "total_queries": total_queries,
            "grounded_queries": grounded_queries,
            "unanswered_queries_count": unanswered_count,
            "grounded_rate": grounded_rate,
            "avg_latency_ms": round(summary["avg_latency_ms"], 1),
            "open_tickets_count": open_tickets,
            "trend_7d": _build_daily_trend(conn, days=7, company_id=company_id),
            "trend_30d": _build_daily_trend(conn, days=30, company_id=company_id),
            "recent_queries": recent_queries,
            "knowledge_gaps": knowledge_gaps,
        }
    finally:
        conn.close()


def get_platform_analytics() -> dict:
    """Aggregate global telemetry across all companies for the SupportIQ Super-Admin."""
    conn = get_connection()
    try:
        company_counts = conn.execute(
            """
            SELECT
                COUNT(*) AS total_companies,
                COALESCE(SUM(is_active), 0) AS active_companies
            FROM companies
            """
        ).fetchone()

        total_documents = conn.execute(
            "SELECT COUNT(*) AS count FROM documents"
        ).fetchone()["count"]

        query_summary = conn.execute(
            """
            SELECT
                COUNT(*) AS total_queries,
                COALESCE(SUM(was_answered), 0) AS grounded_queries,
                COALESCE(AVG(latency_ms), 0) AS avg_latency_ms
            FROM query_logs
            """
        ).fetchone()

        total_open_tickets = conn.execute(
            "SELECT COUNT(*) AS count FROM support_tickets WHERE status = 'open'"
        ).fetchone()["count"]

        breakdown_rows = conn.execute(
            """
            SELECT
                c.company_id,
                c.name,
                c.is_active,
                COALESCE(d.document_count, 0) AS document_count,
                COALESCE(q.query_count, 0) AS query_count,
                COALESCE(q.grounded_count, 0) AS grounded_count
            FROM companies c
            LEFT JOIN (
                SELECT company_id, COUNT(*) AS document_count
                FROM documents
                GROUP BY company_id
            ) d ON c.company_id = d.company_id
            LEFT JOIN (
                SELECT
                    company_id,
                    COUNT(*) AS query_count,
                    COALESCE(SUM(was_answered), 0) AS grounded_count
                FROM query_logs
                GROUP BY company_id
            ) q ON c.company_id = q.company_id
            ORDER BY query_count DESC, c.created_at DESC
            """
        ).fetchall()

        total_queries = query_summary["total_queries"]
        grounded_queries = query_summary["grounded_queries"]
        platform_grounded_rate = (
            round((grounded_queries / total_queries) * 100, 1)
            if total_queries > 0
            else 0.0
        )

        company_breakdown = [
            {
                "company_id": row["company_id"],
                "name": row["name"],
                "is_active": bool(row["is_active"]),
                "document_count": row["document_count"],
                "query_count": row["query_count"],
                "grounded_rate": (
                    round((row["grounded_count"] / row["query_count"]) * 100, 1)
                    if row["query_count"] > 0
                    else 0.0
                ),
            }
            for row in breakdown_rows
        ]

        return {
            "total_companies": company_counts["total_companies"],
            "active_companies": company_counts["active_companies"],
            "total_documents": total_documents,
            "total_queries": total_queries,
            "platform_grounded_rate": platform_grounded_rate,
            "avg_latency_ms": round(query_summary["avg_latency_ms"], 1),
            "total_open_tickets": total_open_tickets,
            "trend_7d": _build_daily_trend(conn, days=7, company_id=None),
            "company_breakdown": company_breakdown,
        }
    finally:
        conn.close()


# --------------------------------------------------
# Support Ticket & Human Escalation Helpers
# --------------------------------------------------


def create_escalation_ticket(
    company_id: str,
    session_id: str | None,
    customer_email: str | None,
    issue_note: str | None,
    client,
    model: str,
) -> dict:
    """Summarize the chat session and create an open support ticket for the company."""
    conn = get_connection()
    valid_session_id = None
    history = []

    try:
        if session_id:
            row = conn.execute(
                """
                SELECT session_id FROM chat_sessions
                WHERE session_id = ? AND company_id = ?
                """,
                (session_id, company_id),
            ).fetchone()
            if row is not None:
                valid_session_id = session_id
                history = get_recent_messages(session_id, limit=10)
    finally:
        conn.close()

    summary_text = (issue_note or "").strip()
    if history:
        transcript = "\n".join(
            f"{turn['role'].capitalize()}: {turn['content']}"
            for turn in history
        )
        try:
            response = client.responses.create(
                model=model,
                instructions=(
                    "Summarize this customer support chat in 2 concise sentences "
                    "for a human support agent. State what the customer needs and "
                    "what the AI could not resolve."
                ),
                input=(
                    f"Chat transcript:\n{transcript}\n\n"
                    f"Additional customer note: {summary_text or 'None'}"
                ),
            )
            generated = response.output_text.strip()
            if generated:
                summary_text = generated
        except Exception:
            if not summary_text:
                summary_text = history[-1]["content"][:300]

    if not summary_text:
        raise ValueError("Provide either a valid session_id with messages or an issue_note.")

    ticket_id = f"tkt_{uuid4().hex[:10]}"
    now = utc_now_iso()

    conn = get_connection()
    try:
        with conn:
            conn.execute(
                """
                INSERT INTO support_tickets (
                    ticket_id,
                    company_id,
                    session_id,
                    customer_email,
                    summary,
                    status,
                    created_at,
                    updated_at
                ) VALUES (?, ?, ?, ?, ?, 'open', ?, ?)
                """,
                (
                    ticket_id,
                    company_id,
                    valid_session_id,
                    customer_email.strip() if customer_email else None,
                    summary_text,
                    now,
                    now,
                ),
            )
    finally:
        conn.close()

    return {
        "ticket_id": ticket_id,
        "company_id": company_id,
        "session_id": valid_session_id,
        "customer_email": customer_email.strip() if customer_email else None,
        "summary": summary_text,
        "status": "open",
        "created_at": now,
    }


def list_company_tickets(company_id: str, status: str | None = None) -> list[dict]:
    """List escalation tickets belonging to a company."""
    conn = get_connection()
    try:
        if status:
            rows = conn.execute(
                """
                SELECT * FROM support_tickets
                WHERE company_id = ? AND status = ?
                ORDER BY created_at DESC
                """,
                (company_id, status),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT * FROM support_tickets
                WHERE company_id = ?
                ORDER BY created_at DESC
                """,
                (company_id,),
            ).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


def update_ticket_status(ticket_id: str, company_id: str, status: str) -> dict | None:
    """Update a ticket status ('open' or 'resolved') within the company workspace."""
    if status not in {"open", "resolved"}:
        raise ValueError("Status must be 'open' or 'resolved'.")

    now = utc_now_iso()
    conn = get_connection()
    try:
        with conn:
            cursor = conn.execute(
                """
                UPDATE support_tickets
                SET status = ?, updated_at = ?
                WHERE ticket_id = ? AND company_id = ?
                """,
                (status, now, ticket_id, company_id),
            )
            if cursor.rowcount == 0:
                return None

        row = conn.execute(
            "SELECT * FROM support_tickets WHERE ticket_id = ?",
            (ticket_id,),
        ).fetchone()
        return dict(row)
    finally:
        conn.close()