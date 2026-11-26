from app.services.database import (
    DEFAULT_COMPANY_ID,
    get_connection,
    utc_now_iso,
)


def _row_to_dict(row) -> dict | None:
    if row is None:
        return None
    data = dict(row)
    # Alias created_at as uploaded_at so existing frontend normalizers work seamlessly
    data["uploaded_at"] = data["created_at"]
    return data


def register_document(
    document_id: str,
    original_filename: str,
    saved_filename: str,
    file_size: int,
    company_id: str = DEFAULT_COMPANY_ID,
) -> dict:
    created_at = utc_now_iso()
    conn = get_connection()
    try:
        with conn:
            conn.execute(
                """
                INSERT INTO documents (
                    document_id,
                    company_id,
                    original_filename,
                    saved_filename,
                    file_size,
                    status,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, 'uploaded', ?)
                """,
                (
                    document_id,
                    company_id,
                    original_filename,
                    saved_filename,
                    file_size,
                    created_at,
                ),
            )
        return get_document(document_id, company_id=company_id)
    finally:
        conn.close()


def update_document_status(
    document_id: str,
    status: str,
    total_pages: int | None = None,
    total_chunks: int | None = None,
) -> dict | None:
    conn = get_connection()
    try:
        with conn:
            if total_pages is not None and total_chunks is not None:
                conn.execute(
                    """
                    UPDATE documents
                    SET status = ?, total_pages = ?, total_chunks = ?
                    WHERE document_id = ?
                    """,
                    (status, total_pages, total_chunks, document_id),
                )
            else:
                conn.execute(
                    """
                    UPDATE documents
                    SET status = ?
                    WHERE document_id = ?
                    """,
                    (status, document_id),
                )
        return get_document(document_id)
    finally:
        conn.close()


def list_documents(company_id: str | None = None) -> list[dict]:
    conn = get_connection()
    try:
        if company_id:
            rows = conn.execute(
                """
                SELECT * FROM documents
                WHERE company_id = ?
                ORDER BY created_at DESC
                """,
                (company_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT * FROM documents
                ORDER BY created_at DESC
                """
            ).fetchall()
        return [_row_to_dict(row) for row in rows]
    finally:
        conn.close()


def get_document(
    document_id: str,
    company_id: str | None = None,
) -> dict | None:
    conn = get_connection()
    try:
        if company_id:
            row = conn.execute(
                """
                SELECT * FROM documents
                WHERE document_id = ? AND company_id = ?
                """,
                (document_id, company_id),
            ).fetchone()
        else:
            row = conn.execute(
                """
                SELECT * FROM documents
                WHERE document_id = ?
                """,
                (document_id,),
            ).fetchone()
        return _row_to_dict(row)
    finally:
        conn.close()


def delete_document(
    document_id: str,
    company_id: str | None = None,
) -> bool:
    conn = get_connection()
    try:
        with conn:
            if company_id:
                cursor = conn.execute(
                    """
                    DELETE FROM documents
                    WHERE document_id = ? AND company_id = ?
                    """,
                    (document_id, company_id),
                )
            else:
                cursor = conn.execute(
                    """
                    DELETE FROM documents
                    WHERE document_id = ?
                    """,
                    (document_id,),
                )
        return cursor.rowcount > 0
    finally:
        conn.close()