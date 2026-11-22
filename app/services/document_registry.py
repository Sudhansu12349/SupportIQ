
import json
from pathlib import Path
from datetime import datetime, timezone


PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent

METADATA_PATH = (
    PROJECT_ROOT
    / "app"
    / "data"
    / "document_metadata.json"
)


def load_documents():

    if not METADATA_PATH.exists():
        return {}

    with METADATA_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_documents(documents):

    METADATA_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with METADATA_PATH.open("w", encoding="utf-8") as file:
        json.dump(
            documents,
            file,
            indent=4
        )


def register_document(
    document_id,
    original_filename,
    saved_filename,
    file_size
):

    documents = load_documents()

    metadata = {
        "document_id": document_id,
        "original_filename": original_filename,
        "saved_filename": saved_filename,
        "file_size": file_size,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
        "status": "uploaded"
    }

    documents[document_id] = metadata

    save_documents(documents)

    return metadata


def get_document(document_id):

    documents = load_documents()

    return documents.get(document_id)


def list_documents():

    documents = load_documents()

    return list(documents.values())


def update_document_status(document_id, status):

    documents = load_documents()

    if document_id not in documents:
        return None

    documents[document_id]["status"] = status

    save_documents(documents)

    return documents[document_id]

def delete_document(document_id):
    documents = load_documents()

    if document_id not in documents:
        return None

    deleted_document = documents.pop(document_id)
    save_documents(documents)

    return deleted_document
