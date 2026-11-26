import hashlib
import os
import secrets
from uuid import uuid4

from fastapi import HTTPException, Security
from fastapi.security import APIKeyHeader

from app.services.database import get_connection, utc_now_iso

platform_key_header = APIKeyHeader(
    name="X-Platform-Key",
    scheme_name="Platform Super-Admin Key",
    auto_error=False,
)

company_admin_key_header = APIKeyHeader(
    name="X-Company-Admin-Key",
    scheme_name="Company Admin Key",
    auto_error=False,
)

widget_key_header = APIKeyHeader(
    name="X-Widget-Key",
    scheme_name="Widget Public Key",
    auto_error=False,
)


def _hash_key(raw_key: str) -> str:
    return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()


# --------------------------------------------------
# Company Management Helpers
# --------------------------------------------------


def create_company(name: str) -> dict:
    """Create a new tenant company and return its one-time raw keys."""
    clean_name = name.strip()
    if not clean_name:
        raise ValueError("Company name cannot be empty.")

    company_id = f"comp_{uuid4().hex[:12]}"
    raw_admin_key = f"sk_live_{secrets.token_urlsafe(24)}"
    widget_public_key = f"pk_live_{secrets.token_hex(16)}"
    created_at = utc_now_iso()

    conn = get_connection()
    try:
        with conn:
            conn.execute(
                """
                INSERT INTO companies (
                    company_id,
                    name,
                    admin_key_hash,
                    admin_key_prefix,
                    widget_public_key,
                    is_active,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, 1, ?)
                """,
                (
                    company_id,
                    clean_name,
                    _hash_key(raw_admin_key),
                    raw_admin_key[:12],
                    widget_public_key,
                    created_at,
                ),
            )
    finally:
        conn.close()

    return {
        "company_id": company_id,
        "name": clean_name,
        "admin_api_key": raw_admin_key,  # Shown once upon creation
        "admin_key_prefix": raw_admin_key[:12],
        "widget_public_key": widget_public_key,
        "is_active": True,
        "created_at": created_at,
    }


def list_companies() -> list[dict]:
    """Return all registered companies with their document counts."""
    conn = get_connection()
    try:
        rows = conn.execute(
            """
            SELECT
                c.company_id,
                c.name,
                c.admin_key_prefix,
                c.widget_public_key,
                c.is_active,
                c.created_at,
                COUNT(d.document_id) AS document_count
            FROM companies c
            LEFT JOIN documents d ON c.company_id = d.company_id
            GROUP BY c.company_id
            ORDER BY c.created_at DESC
            """
        ).fetchall()
        result = []
        for row in rows:
            item = dict(row)
            item["is_active"] = bool(item["is_active"])
            result.append(item)
        return result
    finally:
        conn.close()


def set_company_active_status(company_id: str, is_active: bool) -> dict | None:
    """Activate or suspend a tenant company."""
    conn = get_connection()
    try:
        with conn:
            cursor = conn.execute(
                """
                UPDATE companies
                SET is_active = ?
                WHERE company_id = ?
                """,
                (1 if is_active else 0, company_id),
            )
            if cursor.rowcount == 0:
                return None

        row = conn.execute(
            """
            SELECT company_id, name, admin_key_prefix, widget_public_key, is_active, created_at
            FROM companies
            WHERE company_id = ?
            """,
            (company_id,),
        ).fetchone()
        data = dict(row)
        data["is_active"] = bool(data["is_active"])
        return data
    finally:
        conn.close()


# --------------------------------------------------
# FastAPI Security Dependencies (3 Tiers)
# --------------------------------------------------


def verify_platform_admin(
    api_key: str | None = Security(platform_key_header),
) -> bool:
    """Tier 1: SupportIQ Super-Admin authentication."""
    expected_key = os.getenv("SUPPORTIQ_SUPER_ADMIN_KEY") or os.getenv("SUPPORTIQ_ADMIN_KEY")
    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="Platform admin key is not configured.",
        )

    if not api_key or not secrets.compare_digest(api_key, expected_key):
        raise HTTPException(
            status_code=401,
            detail="Invalid platform admin credentials.",
        )

    return True


def verify_company_admin(
    api_key: str | None = Security(company_admin_key_header),
) -> dict:
    """Tier 2: Company Admin authentication. Returns the authenticated company record."""
    if not api_key:
        raise HTTPException(
            status_code=401,
            detail="Missing X-Company-Admin-Key header.",
        )

    conn = get_connection()
    try:
        row = conn.execute(
            """
            SELECT company_id, name, admin_key_prefix, widget_public_key, is_active, created_at
            FROM companies
            WHERE admin_key_hash = ?
            """,
            (_hash_key(api_key),),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid company admin API key.",
        )

    company = dict(row)
    if not company["is_active"]:
        raise HTTPException(
            status_code=403,
            detail="Company workspace is suspended.",
        )

    company["is_active"] = True
    return company


def verify_widget_key(
    api_key: str | None = Security(widget_key_header),
) -> dict:
    """Tier 3: Public Website Widget authentication. Resolves company_id from widget key."""
    if not api_key:
        raise HTTPException(
            status_code=401,
            detail="Missing X-Widget-Key header.",
        )

    conn = get_connection()
    try:
        row = conn.execute(
            """
            SELECT company_id, name, widget_public_key, is_active
            FROM companies
            WHERE widget_public_key = ?
            """,
            (api_key,),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid widget public key.",
        )

    company = dict(row)
    if not company["is_active"]:
        raise HTTPException(
            status_code=403,
            detail="Support widget is currently disabled for this company.",
        )

    company["is_active"] = True
    return company