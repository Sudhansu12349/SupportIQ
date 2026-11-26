import json
from uuid import uuid4

from app.services.database import get_connection, utc_now_iso


def get_or_create_session(session_id: str | None, company_id: str) -> str:
    """Return a valid session_id owned by company_id, creating one if needed."""
    conn = get_connection()
    now = utc_now_iso()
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
                with conn:
                    conn.execute(
                        "UPDATE chat_sessions SET updated_at = ? WHERE session_id = ?",
                        (now, session_id),
                    )
                return session_id

        new_session_id = f"sess_{uuid4().hex[:16]}"
        with conn:
            conn.execute(
                """
                INSERT INTO chat_sessions (session_id, company_id, created_at, updated_at)
                VALUES (?, ?, ?, ?)
                """,
                (new_session_id, company_id, now, now),
            )
        return new_session_id
    finally:
        conn.close()


def get_recent_messages(session_id: str, limit: int = 6) -> list[dict]:
    """Fetch the most recent conversation turns in chronological order."""
    conn = get_connection()
    try:
        rows = conn.execute(
            """
            SELECT role, content, created_at
            FROM chat_messages
            WHERE session_id = ?
            ORDER BY id DESC
            LIMIT ?
            """,
            (session_id, limit),
        ).fetchall()
        return [dict(row) for row in reversed(rows)]
    finally:
        conn.close()


def save_message(
    session_id: str,
    role: str,
    content: str,
    citations: list[dict] | None = None,
    top_rerank_score: float | None = None,
) -> None:
    """Persist a single user or assistant turn in chat_messages."""
    conn = get_connection()
    now = utc_now_iso()
    citations_json = json.dumps(citations) if citations is not None else None
    try:
        with conn:
            conn.execute(
                """
                INSERT INTO chat_messages (
                    session_id,
                    role,
                    content,
                    citations_json,
                    top_rerank_score,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    session_id,
                    role,
                    content,
                    citations_json,
                    top_rerank_score,
                    now,
                ),
            )
            conn.execute(
                "UPDATE chat_sessions SET updated_at = ? WHERE session_id = ?",
                (now, session_id),
            )
    finally:
        conn.close()


def rewrite_followup_query(
    question: str,
    history: list[dict],
    client,
    model: str,
) -> str:
    """Rewrite follow-up questions using prior turns; no-op on first turn."""
    if not history:
        return question

    transcript = "\n".join(
        f"{turn['role'].capitalize()}: {turn['content']}"
        for turn in history[-4:]
    )

    try:
        response = client.responses.create(
            model=model,
            instructions=(
                "Rewrite the customer's latest message into a standalone search query "
                "using the conversation history so pronouns and implicit references are "
                "explicit. Return ONLY the rewritten query text. If the message is already "
                "self-contained, return it unchanged."
            ),
            input=(
                f"Conversation history:\n{transcript}\n\n"
                f"Latest customer message:\n{question}"
            ),
        )
        rewritten = response.output_text.strip()
        return rewritten if rewritten else question
    except Exception:
        return question


def log_query(
    company_id: str,
    session_id: str | None,
    question: str,
    rewritten_question: str,
    top_rerank_score: float | None,
    was_answered: bool,
    latency_ms: float,
) -> None:
    """Record query telemetry for company and platform analytics."""
    conn = get_connection()
    try:
        with conn:
            conn.execute(
                """
                INSERT INTO query_logs (
                    company_id,
                    session_id,
                    question,
                    rewritten_question,
                    top_rerank_score,
                    was_answered,
                    latency_ms,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    company_id,
                    session_id,
                    question,
                    rewritten_question,
                    top_rerank_score,
                    1 if was_answered else 0,
                    round(latency_ms, 2),
                    utc_now_iso(),
                ),
            )
    finally:
        conn.close()