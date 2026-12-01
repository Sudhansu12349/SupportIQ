from datetime import datetime, timezone
import json
from pathlib import Path
import secrets
import sqlite3

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_DIR = PROJECT_ROOT / "app" / "data"
DB_PATH = DATA_DIR / "supportiq.db"
LEGACY_JSON_PATH = DATA_DIR / "document_metadata.json"

DEFAULT_COMPANY_ID = "comp_default"
_DB_INITIALIZED = False


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_connection() -> sqlite3.Connection:
    """Return a SQLite connection with Row factory and foreign keys enabled."""
    global _DB_INITIALIZED
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")

    if not _DB_INITIALIZED:
        _DB_INITIALIZED = True
        _initialize_schema(conn)

    return conn


def _initialize_schema(conn: sqlite3.Connection) -> None:
    """Create multi-tenant tables, seed default workspace, and migrate legacy JSON."""
    with conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS companies (
                company_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                admin_key_hash TEXT NOT NULL,
                admin_key_prefix TEXT NOT NULL,
                widget_public_key TEXT UNIQUE NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS documents (
                document_id TEXT PRIMARY KEY,
                company_id TEXT NOT NULL,
                original_filename TEXT NOT NULL,
                saved_filename TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'uploaded',
                total_pages INTEGER DEFAULT 0,
                total_chunks INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chat_sessions (
                session_id TEXT PRIMARY KEY,
                company_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                citations_json TEXT,
                top_rerank_score REAL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (session_id) REFERENCES chat_sessions(session_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS query_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company_id TEXT NOT NULL,
                session_id TEXT,
                question TEXT NOT NULL,
                rewritten_question TEXT,
                top_rerank_score REAL,
                was_answered INTEGER NOT NULL DEFAULT 0,
                latency_ms REAL NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_documents_company
                ON documents(company_id);

            CREATE INDEX IF NOT EXISTS idx_query_logs_company_created
                ON query_logs(company_id, created_at);

            CREATE TABLE IF NOT EXISTS support_tickets (
                ticket_id TEXT PRIMARY KEY,
                company_id TEXT NOT NULL,
                session_id TEXT,
                customer_email TEXT,
                summary TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_tickets_company_status
                ON support_tickets(company_id, status);

            """
        )

        # Seed the backward-compatible default workspace if missing
        conn.execute(
            """
            INSERT OR IGNORE INTO companies (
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
                DEFAULT_COMPANY_ID,
                "Default Workspace",
                "default_local_workspace",
                "sk_default",
                f"pk_default_{secrets.token_hex(8)}",
                utc_now_iso(),
            ),
        )

        _migrate_legacy_json(conn)


def _migrate_legacy_json(conn: sqlite3.Connection) -> None:
    """Import existing document_metadata.json records into comp_default once."""
    if not LEGACY_JSON_PATH.exists():
        return

    try:
        raw = json.loads(LEGACY_JSON_PATH.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return

    if isinstance(raw, list):
        records = raw
    elif isinstance(raw, dict):
        if isinstance(raw.get("documents"), list):
            records = raw["documents"]
        else:
            records = list(raw.values())
    else:
        return

    for item in records:
        if not isinstance(item, dict) or not item.get("document_id"):
            continue

        conn.execute(
            """
            INSERT OR IGNORE INTO documents (
                document_id,
                company_id,
                original_filename,
                saved_filename,
                file_size,
                status,
                total_pages,
                total_chunks,
                created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item["document_id"],
                item.get("company_id", DEFAULT_COMPANY_ID),
                item.get("original_filename", item.get("saved_filename", "document.pdf")),
                item.get("saved_filename", f"{item['document_id']}.pdf"),
                int(item.get("file_size", 0)),
                item.get("status", "processed"),
                int(item.get("total_pages", 0)),
                int(item.get("total_chunks", 0)),
                item.get("uploaded_at") or item.get("created_at") or utc_now_iso(),
            ),
        )
def get_company_by_id(company_id: str) -> dict | None:
    """Return basic company details by company_id, or None if not found."""
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT company_id, name, is_active FROM companies WHERE company_id = ?",
            (company_id,),
        ).fetchone()
        return dict(row) if row is not None else None
    finally:
        conn.close()
        
def delete_company(company_id: str) -> bool:
    """Permanently delete a company and cascade-delete all tenant DB records."""
    conn = get_connection()
    try:
        with conn:
            cursor = conn.execute(
                "DELETE FROM companies WHERE company_id = ?",
                (company_id,),
            )
            return cursor.rowcount > 0
    finally:
        conn.close()