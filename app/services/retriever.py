from app.services.vector_store import VectorStore


class Retriever:
    """Retrieve relevant policy chunks using ChromaDB."""

    def __init__(self, vector_store: VectorStore):
        self.vector_store = vector_store

    def search(
        self,
        query: str,
        top_k: int = 3,
        document_ids: list[str] | None = None,
        company_id: str | None = None,
    ) -> list[dict]:
        """Search for relevant chunks with optional company and document filtering."""
        kwargs = {
            "query": query,
            "top_k": top_k,
        }
        if document_ids is not None:
            kwargs["document_ids"] = document_ids
        if company_id is not None:
            kwargs["company_id"] = company_id

        return self.vector_store.search(**kwargs)