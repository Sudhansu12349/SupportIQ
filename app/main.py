from app.services.analytics import (
    get_company_analytics,
    get_platform_analytics,
    create_escalation_ticket,
    list_company_tickets,
    update_ticket_status,
)
import time
from app.services.session_memory import (
    get_or_create_session,
    get_recent_messages,
    save_message,
    rewrite_followup_query,
    log_query,
)
from fastapi.middleware.cors import CORSMiddleware
from functools import lru_cache
from app.services.document_registry import update_document_status
from app.services.document_registry import (
    register_document,
    list_documents,
    get_document,
    delete_document
)
from app.services.database import DEFAULT_COMPANY_ID,delete_company,get_company_by_id
from app.services.auth import (
    create_company,
    list_companies,
    set_company_active_status,
    verify_platform_admin,
    verify_company_admin,
    verify_widget_key,
)
from pathlib import Path
from uuid import uuid4
import logging

from fastapi import (
    FastAPI,
    HTTPException,
    UploadFile,
    File
)
from pydantic import BaseModel, Field

from app.services.document_loader import extract_pages
from app.services.chunker import chunk_pages
from app.services.embeddings import EmbeddingService
from app.services.vector_store import VectorStore
from app.services.retriever import Retriever
from app.services.answer_generator import AnswerGenerator
from app.services.bm25_retriever import BM25Retriever
from app.services.hybrid_retriever import HybridRetriever
from app.services.reranker import Reranker
import os
import secrets
from dotenv import load_dotenv
from fastapi import Depends, Security
from fastapi.security import APIKeyHeader

# --------------------------------------------------
# Logging configuration
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


PROJECT_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(PROJECT_ROOT / ".env")
# --------------------------------------------------
# FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="SupportIQ",
    version="0.3.0"
)
cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://localhost:3000",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------
# Admin authentication configuration
# --------------------------------------------------

admin_key_header = APIKeyHeader(
    name="X-Admin-Key",
    scheme_name="Admin API Key",
    auto_error=False
)


def verify_admin_key(
    api_key: str | None = Security(admin_key_header)
):
    expected_key = os.getenv("SUPPORTIQ_ADMIN_KEY")

    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="Admin authentication is not configured."
        )

    if not api_key or not secrets.compare_digest(
        api_key, expected_key
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid admin credentials."
        )

    return True

# --------------------------------------------------
# Project paths and configuration
# --------------------------------------------------



PDF_PATH = (
    PROJECT_ROOT
    / "app"
    / "data"
    / "policies"
    / "Portronics- Warranty, Return & Refund Policy – Portronics.pdf"
)

CHROMA_PATH = PROJECT_ROOT / "chroma_db"

# Uploaded documents directory
UPLOAD_DIR = PROJECT_ROOT / "app" / "data" / "uploads"

# Upload limits
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
CHUNK_SIZE = 1024 * 1024          # 1 MB


# --------------------------------------------------
# Request and response models
# --------------------------------------------------

MIN_RERANK_SCORE = float(os.getenv("MIN_RERANK_SCORE", "0.15"))


class ChatRequest(BaseModel):
    question: str = Field(
        min_length=1,
        max_length=2000,
    )
    document_ids: list[str] | None = None
    session_id: str | None = None


class WidgetChatRequest(BaseModel):
    question: str = Field(
        min_length=1,
        max_length=2000,
    )
    session_id: str | None = None


class Citation(BaseModel):
    source: str
    page_number: int
    rerank_score: float


class ChatResponse(BaseModel):
    answer: str
    citations: list[Citation]
    session_id: str | None = None
    grounded: bool = True


class WidgetChatResponse(BaseModel):
    session_id: str
    company_name: str
    answer: str
    citations: list[Citation]
    grounded: bool

# --------------------------------------------------
# Initialize RAG services once
# --------------------------------------------------
@lru_cache(maxsize=1)
def get_embedding_model():
    embedding_service = EmbeddingService()
    return embedding_service.model

@lru_cache(maxsize=1)
def get_uploaded_vector_store():

    return VectorStore(
        embedding_model=get_embedding_model(),
        persist_directory=str(CHROMA_PATH),
        collection_name="supportiq_uploaded_documents"
    )

@lru_cache(maxsize=1)
def get_uploaded_bm25_retriever():
    """Initialize BM25 using all persisted uploaded chunks."""

    logger.info("Initializing uploaded-document BM25 index")

    vector_store = get_uploaded_vector_store()

    # Recover existing chunks from persistent ChromaDB
    chunks = vector_store.get_all_chunks()

    logger.info(
        "Recovered %d chunks from uploaded-document collection",
        len(chunks)
    )

    # Support an initially empty ChromaDB collection
    if chunks:
        bm25_retriever = BM25Retriever(chunks)
    else:
        bm25_retriever = BM25Retriever()

    logger.info("Uploaded-document BM25 index initialized")

    return bm25_retriever


@lru_cache(maxsize=1)
def get_uploaded_hybrid_retriever():
    """Create hybrid retrieval for uploaded documents."""

    vector_retriever = Retriever(
        get_uploaded_vector_store()
    )

    bm25_retriever = get_uploaded_bm25_retriever()

    return HybridRetriever(
        vector_retriever=vector_retriever,
        bm25_retriever=bm25_retriever
    )


@lru_cache(maxsize=1)
def get_rag_services():

    logger.info("Initializing SupportIQ RAG services")

    # 1. Load PDF pages
    pages = extract_pages(str(PDF_PATH))
    logger.info("Loaded %d PDF pages", len(pages))

    # 2. Split pages into chunks
    chunks = chunk_pages(pages)
    logger.info("Created %d document chunks", len(chunks))

    # 3. Initialize embedding model
    embedding_model = get_embedding_model()

    # 4. Initialize ChromaDB
    vector_store = VectorStore(
        embedding_model=embedding_model,
        persist_directory=str(CHROMA_PATH)
    )

    vector_store.add_chunks(chunks)

    # 5. Initialize semantic retriever
    vector_retriever = Retriever(vector_store)

    # 6. Initialize BM25 retriever
    bm25_retriever = BM25Retriever(chunks)

    # 7. Combine both retrievers using RRF
    hybrid_retriever = HybridRetriever(
        vector_retriever=vector_retriever,
        bm25_retriever=bm25_retriever
    )

    # 8. Initialize Cross-Encoder reranker
    reranker = Reranker()

    # 9. Initialize answer generator
    answer_generator = AnswerGenerator()

    logger.info("SupportIQ RAG services initialized successfully")

    return hybrid_retriever, reranker, answer_generator


# --------------------------------------------------
# Root endpoint
# --------------------------------------------------

@app.get("/")
def root():

    return {
        "message": "Welcome to SupportIQ",
        "status": "running"
    }


# --------------------------------------------------
# Health endpoint
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "healthy"
    }


# --------------------------------------------------
# Document upload endpoint
# --------------------------------------------------

@app.post("/documents/upload", status_code=201)
async def upload_document(file: UploadFile = File(...)):

    # 1. Validate filename
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required."
        )

    # 2. Validate file extension
    if Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    # 3. Generate a unique filename
    document_id = str(uuid4())
    saved_filename = f"{document_id}.pdf"

    UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    file_path = UPLOAD_DIR / saved_filename

    total_size = 0

    try:

        # 4. Read the first chunk
        first_chunk = await file.read(CHUNK_SIZE)

        # 5. Validate PDF signature
        if not first_chunk.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file."
            )

        # 6. Save the file in chunks
        with file_path.open("wb") as buffer:

            chunk = first_chunk

            while chunk:

                total_size += len(chunk)

                # Check maximum file size
                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size exceeds the 10 MB limit."
                    )

                buffer.write(chunk)

                # Read next chunk
                chunk = await file.read(CHUNK_SIZE)

        logger.info(
             "Document uploaded successfully: %s",
              saved_filename
        )

        # 7. Register document metadata
        metadata = register_document(
                document_id=document_id,
                original_filename=file.filename,
                saved_filename=saved_filename,
                file_size=total_size
        )
       # 8. Extract PDF pages
        update_document_status(document_id, "processing")
           

        pages = extract_pages(str(file_path))

        logger.info(
            "Extracted %d pages from %s",
            len(pages),
            saved_filename
        )

       # 9. Split pages into chunks
       # Preserve original filename for citations
        for page in pages:
           page["source"] = file.filename

       # Generate document-specific chunks
        chunks = chunk_pages(
            pages,
            document_id=document_id)
        for chunk_item in chunks:
            chunk_item["company_id"] = DEFAULT_COMPANY_ID
        

        logger.info(
         "Generated %d chunks from %s",
         len(chunks),
         saved_filename
        )
        # Store uploaded document chunks in ChromaDB
        uploaded_vector_store = get_uploaded_vector_store()

        uploaded_vector_store.add_chunks(chunks)

        logger.info(
            "Stored %d chunks in ChromaDB for document %s",
            len(chunks),
            document_id
        )

        # Update BM25 if it has already been initialized
        if get_uploaded_bm25_retriever.cache_info().currsize > 0:

           uploaded_bm25 = get_uploaded_bm25_retriever()

           uploaded_bm25.add_chunks(chunks)

        logger.info(
            "Added %d chunks to the uploaded-document BM25 index",
            len(chunks)
        )
 
        # 10. Update document status
        update_document_status(document_id, "processed",
                               total_pages=len(pages),
                               total_chunks=len(chunks),
                            )

        # 11. Return upload and processing information
        return {
           **metadata,
           "total_pages": len(pages),
           "total_chunks": len(chunks),
          "status": "processed",
           "message": "PDF uploaded, extracted and chunked successfully."
        }

    except HTTPException:

        # Remove incomplete file
        file_path.unlink(missing_ok=True)
        raise

    except Exception:

        file_path.unlink(missing_ok=True)

        update_document_status(document_id, "failed")

        logger.exception(
         "Document processing failed: %s",
          document_id
        )

        raise HTTPException(
           status_code=500,
           detail="Document processing failed."
        )

    except OSError:

        # Remove incomplete file
        file_path.unlink(missing_ok=True)

        logger.exception(
            "Failed to save uploaded document"
        )

        raise HTTPException(
            status_code=500,
            detail="Could not save the uploaded document."
        )

    finally:
        await file.close()

# --------------------------------------------------
# List all uploaded documents
# --------------------------------------------------

@app.get("/documents")
def get_all_documents():

    documents = list_documents()

    return {
        "total_documents": len(documents),
        "documents": documents
    }


# --------------------------------------------------
# Get a specific document by ID
# --------------------------------------------------

@app.get("/documents/{document_id}")
def get_document_details(document_id: str):

    document = get_document(document_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    return document


# --------------------------------------------------
# Shared RAG execution helper & Chat endpoints
# --------------------------------------------------


def _execute_rag_turn(
    question: str,
    company_id: str,
    session_id: str | None = None,
    document_ids: list[str] | None = None,
    use_default_policy_fallback: bool = False,
) -> dict:
    """Run multi-turn rewrite, tenant-scoped hybrid search, rerank cutoff, and logging."""
    start_time = time.perf_counter()

    active_session_id = get_or_create_session(session_id, company_id=company_id)
    history = get_recent_messages(active_session_id, limit=6)

    default_retriever, reranker, answer_generator = get_rag_services()

    search_query = rewrite_followup_query(
        question=question,
        history=history,
        client=answer_generator.client,
        model=answer_generator.model,
    )

    if use_default_policy_fallback:
        candidates = default_retriever.search(
            query=search_query,
            top_k=10,
            candidate_k=10,
        )
    else:
        candidates = get_uploaded_hybrid_retriever().search(
            query=search_query,
            top_k=10,
            candidate_k=10,
            document_ids=document_ids,
            company_id=company_id,
        )

    reranked = reranker.rerank(
        query=search_query,
        documents=candidates,
        top_k=3,
    )

    top_score = reranked[0]["rerank_score"] if reranked else None
    qualified_results = [
        item for item in reranked
        if item["rerank_score"] >= MIN_RERANK_SCORE
    ]

    grounded = len(qualified_results) > 0
    answer = answer_generator.generate_answer(
        search_query,
        qualified_results,
    )

    citations = [
        Citation(
            source=item["source"],
            page_number=item["page_number"],
            rerank_score=item["rerank_score"],
        )
        for item in qualified_results
    ]

    save_message(active_session_id, role="user", content=question)
    save_message(
        active_session_id,
        role="assistant",
        content=answer,
        citations=[c.model_dump() for c in citations],
        top_rerank_score=top_score,
    )

    latency_ms = (time.perf_counter() - start_time) * 1000
    log_query(
        company_id=company_id,
        session_id=active_session_id,
        question=question,
        rewritten_question=search_query,
        top_rerank_score=top_score,
        was_answered=grounded,
        latency_ms=latency_ms,
    )

    return {
        "session_id": active_session_id,
        "answer": answer,
        "citations": citations,
        "grounded": grounded,
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(
            status_code=422,
            detail="Question cannot be empty or whitespace.",
        )

    document_ids = request.document_ids
    if document_ids is not None and not document_ids:
        raise HTTPException(
            status_code=422,
            detail="Select at least one document.",
        )

    try:
        if document_ids is not None:
            for document_id in document_ids:
                document = get_document(document_id, company_id=DEFAULT_COMPANY_ID)
                if document is None:
                    raise HTTPException(
                        status_code=404,
                        detail=f"Document not found: {document_id}",
                    )
                if document.get("status") != "processed":
                    raise HTTPException(
                        status_code=409,
                        detail=f"Document is not ready: {document_id}",
                    )
            use_fallback = False
        else:
            processed_docs = [
                d for d in list_documents(company_id=DEFAULT_COMPANY_ID)
                if d.get("status") == "processed"
            ]
            use_fallback = len(processed_docs) == 0

        turn = _execute_rag_turn(
            question=question,
            company_id=DEFAULT_COMPANY_ID,
            session_id=request.session_id,
            document_ids=document_ids,
            use_default_policy_fallback=use_fallback,
        )
        return ChatResponse(**turn)

    except HTTPException:
        raise
    except Exception:
        logger.exception("Error while processing chat request")
        raise HTTPException(
            status_code=500,
            detail="SupportIQ could not process the question. Please try again.",
        )


@app.post("/widget/chat", response_model=WidgetChatResponse)
def widget_chat(
    request: WidgetChatRequest,
    company: dict = Depends(verify_widget_key),
):
    question = request.question.strip()
    if not question:
        raise HTTPException(
            status_code=422,
            detail="Question cannot be empty or whitespace.",
        )

    try:
        turn = _execute_rag_turn(
            question=question,
            company_id=company["company_id"],
            session_id=request.session_id,
            document_ids=None,
            use_default_policy_fallback=False,
        )
        return WidgetChatResponse(
            company_name=company["name"],
            **turn,
        )
    except HTTPException:
        raise
    except Exception:
        logger.exception(
            "Error while processing widget chat for company %s",
            company["company_id"],
        )
        raise HTTPException(
            status_code=500,
            detail="SupportIQ could not process the question. Please try again.",
        )

@app.post("/company/chat", response_model=WidgetChatResponse)
def company_admin_chat(
    request: ChatRequest,
    company: dict = Depends(verify_company_admin),
):
    question = request.question.strip()
    if not question:
        raise HTTPException(
            status_code=422,
            detail="Question cannot be empty or whitespace.",
        )

    try:
        turn = _execute_rag_turn(
            question=question,
            company_id=company["company_id"],
            session_id=request.session_id,
            document_ids=request.document_ids,
            use_default_policy_fallback=False,
        )
        return WidgetChatResponse(
            company_name=company["name"],
            **turn,
        )
    except HTTPException:
        raise
    except Exception:
        logger.exception(
            "Error while processing company admin chat for company %s",
            company["company_id"],
        )
        raise HTTPException(
            status_code=500,
            detail="SupportIQ could not process the question. Please try again.",
        )

class CreateCompanyRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)


class CompanyStatusRequest(BaseModel):
    is_active: bool


# --------------------------------------------------
# Shared PDF ingestion helper (Company-Scoped)
# --------------------------------------------------


async def _ingest_company_pdf(file: UploadFile, company_id: str) -> dict:
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required.")

    if Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")

    document_id = str(uuid4())
    saved_filename = f"{document_id}.pdf"
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    file_path = UPLOAD_DIR / saved_filename
    total_size = 0

    try:
        first_chunk = await file.read(CHUNK_SIZE)
        if not first_chunk.startswith(b"%PDF-"):
            raise HTTPException(status_code=400, detail="Invalid PDF file.")

        with file_path.open("wb") as buffer:
            chunk = first_chunk
            while chunk:
                total_size += len(chunk)
                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size exceeds the 10 MB limit.",
                    )
                buffer.write(chunk)
                chunk = await file.read(CHUNK_SIZE)

        metadata = register_document(
            document_id=document_id,
            original_filename=file.filename,
            saved_filename=saved_filename,
            file_size=total_size,
            company_id=company_id,
        )

        update_document_status(document_id, "processing")
        pages = extract_pages(str(file_path))

        for page in pages:
            page["source"] = file.filename

        chunks = chunk_pages(pages, document_id=document_id)
        for chunk_item in chunks:
            chunk_item["company_id"] = company_id

        get_uploaded_vector_store().add_chunks(chunks)

        if get_uploaded_bm25_retriever.cache_info().currsize > 0:
            get_uploaded_bm25_retriever().add_chunks(chunks)

        update_document_status(
            document_id,
            "processed",
            total_pages=len(pages),
            total_chunks=len(chunks),
        )

        return {
            **metadata,
            "total_pages": len(pages),
            "total_chunks": len(chunks),
            "status": "processed",
            "message": "PDF uploaded and indexed for company workspace.",
        }

    except HTTPException:
        file_path.unlink(missing_ok=True)
        raise
    except OSError:
        file_path.unlink(missing_ok=True)
        logger.exception("Failed to save uploaded document")
        raise HTTPException(status_code=500, detail="Could not save the uploaded document.")
    except Exception:
        file_path.unlink(missing_ok=True)
        update_document_status(document_id, "failed")
        logger.exception("Document processing failed: %s", document_id)
        raise HTTPException(status_code=500, detail="Document processing failed.")
    finally:
        await file.close()


# --------------------------------------------------
# Tier 1: Platform Super-Admin Endpoints
# --------------------------------------------------


@app.post("/platform/companies", status_code=201)
def register_new_company(
    request: CreateCompanyRequest,
    _: bool = Depends(verify_platform_admin),
):
    try:
        company = create_company(request.name)
        logger.info("Registered new company: %s (%s)", company["name"], company["company_id"])
        return company
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@app.get("/platform/companies")
def get_all_companies(
    _: bool = Depends(verify_platform_admin),
):
    companies = list_companies()
    return {
        "total_companies": len(companies),
        "companies": companies,
    }


@app.patch("/platform/companies/{company_id}/status")
def update_company_status(
    company_id: str,
    request: CompanyStatusRequest,
    _: bool = Depends(verify_platform_admin),
):
    if company_id == DEFAULT_COMPANY_ID:
        raise HTTPException(status_code=400, detail="Cannot suspend the default workspace.")

    updated = set_company_active_status(company_id, request.is_active)
    if updated is None:
        raise HTTPException(status_code=404, detail="Company not found.")

    return updated

@app.delete("/platform/companies/{company_id}")
def permanently_delete_company(
    company_id: str,
    _: bool = Depends(verify_platform_admin),
):
    if company_id == DEFAULT_COMPANY_ID:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete the default workspace.",
        )

    company = get_company_by_id(company_id)
    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found.",
        )

    documents = list_documents(company_id=company_id)
    upload_root = UPLOAD_DIR.resolve()

    try:
        # 1. Delete all ChromaDB chunks and embeddings for this company
        get_uploaded_vector_store().delete_by_company_id(company_id)

        # 2. Delete all physical PDFs belonging to this company
        deleted_files = 0
        for doc in documents:
            saved_filename = doc.get("saved_filename")
            if not saved_filename or Path(saved_filename).name != saved_filename:
                continue
            file_path = (UPLOAD_DIR / saved_filename).resolve()
            if file_path.parent == upload_root and file_path.exists():
                file_path.unlink(missing_ok=True)
                deleted_files += 1

        # 3. Delete company from SQLite (cascades to documents, sessions, messages, queries, tickets)
        delete_company(company_id)

        # 4. Invalidate cached retrieval indexes
        get_uploaded_bm25_retriever.cache_clear()
        get_uploaded_hybrid_retriever.cache_clear()

        logger.warning(
            "Super-Admin permanently deleted company: %s (%s)",
            company["name"],
            company_id,
        )

        return {
            "status": "deleted",
            "company_id": company_id,
            "company_name": company["name"],
            "deleted_documents": deleted_files,
            "message": "Company workspace and all associated data permanently deleted.",
        }

    except HTTPException:
        raise
    except Exception:
        logger.exception(
            "Failed to delete company workspace: %s",
            company_id,
        )
        raise HTTPException(
            status_code=500,
            detail="Company deletion failed. Check server logs.",
        )


# --------------------------------------------------
# Tier 2: Company Admin Document Endpoints
# --------------------------------------------------


@app.post("/company/documents/upload", status_code=201)
async def upload_company_document(
    file: UploadFile = File(...),
    company: dict = Depends(verify_company_admin),
):
    return await _ingest_company_pdf(file, company_id=company["company_id"])


@app.get("/company/documents")
def list_company_documents(
    company: dict = Depends(verify_company_admin),
):
    documents = list_documents(company_id=company["company_id"])
    return {
        "company_id": company["company_id"],
        "company_name": company["name"],
        "total_documents": len(documents),
        "documents": documents,
    }


@app.delete("/company/documents/{document_id}")
def delete_company_document(
    document_id: str,
    company: dict = Depends(verify_company_admin),
):
    document = get_document(document_id, company_id=company["company_id"])
    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found in your company workspace.",
        )

    saved_filename = document.get("saved_filename")
    if not saved_filename or Path(saved_filename).name != saved_filename:
        raise HTTPException(status_code=500, detail="Invalid document storage metadata.")

    file_path = (UPLOAD_DIR / saved_filename).resolve()
    if file_path.parent != UPLOAD_DIR.resolve():
        raise HTTPException(status_code=400, detail="Invalid document path.")

    try:
        get_uploaded_vector_store().delete_by_document_id(document_id)
        file_path.unlink(missing_ok=True)
        delete_document(document_id, company_id=company["company_id"])

        get_uploaded_bm25_retriever.cache_clear()
        get_uploaded_hybrid_retriever.cache_clear()

        return {
            "status": "deleted",
            "document_id": document_id,
            "message": "Document permanently deleted from company workspace.",
        }
    except Exception:
        logger.exception("Failed to delete company document: %s", document_id)
        raise HTTPException(status_code=500, detail="Document deletion failed.")

# --------------------------------------------------
# Phase 3: Escalation Tickets & Dual-Level Analytics
# --------------------------------------------------


class EscalateTicketRequest(BaseModel):
    session_id: str | None = None
    customer_email: str | None = Field(default=None, max_length=254)
    issue_note: str | None = Field(default=None, max_length=1000)


class TicketStatusRequest(BaseModel):
    status: str


@app.post("/widget/escalate", status_code=201)
def escalate_widget_chat(
    request: EscalateTicketRequest,
    company: dict = Depends(verify_widget_key),
):
    """Allow an end-user on a company's website to escalate an unresolved chat."""
    _, _, answer_generator = get_rag_services()
    try:
        return create_escalation_ticket(
            company_id=company["company_id"],
            session_id=request.session_id,
            customer_email=request.customer_email,
            issue_note=request.issue_note,
            client=answer_generator.client,
            model=answer_generator.model,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception:
        logger.exception("Failed to create escalation ticket")
        raise HTTPException(status_code=500, detail="Could not create support ticket.")


@app.get("/company/analytics")
def company_analytics(
    company: dict = Depends(verify_company_admin),
):
    """Return live query trends, groundedness rate, and knowledge gaps for one company."""
    analytics = get_company_analytics(company["company_id"])
    return {
        **analytics,
        "company_name": company.get("name") or company.get("company_name") or "",
    }

@app.get("/company/tickets")
def company_tickets(
    status: str | None = None,
    company: dict = Depends(verify_company_admin),
):
    """List customer escalation tickets for the authenticated company."""
    tickets = list_company_tickets(company["company_id"], status=status)
    return {
        "company_id": company["company_id"],
        "total_tickets": len(tickets),
        "tickets": tickets,
    }


@app.patch("/company/tickets/{ticket_id}")
def patch_company_ticket(
    ticket_id: str,
    request: TicketStatusRequest,
    company: dict = Depends(verify_company_admin),
):
    """Mark a company support ticket as 'resolved' or 'open'."""
    try:
        updated = update_ticket_status(
            ticket_id=ticket_id,
            company_id=company["company_id"],
            status=request.status,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    if updated is None:
        raise HTTPException(status_code=404, detail="Ticket not found.")

    return updated


@app.get("/platform/analytics")
def platform_analytics(
    _: bool = Depends(verify_platform_admin),
):
    """Return global cross-company analytics for the SupportIQ Super-Admin."""
    return get_platform_analytics()