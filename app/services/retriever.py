
from app.services.vector_store import VectorStore


class Retriever:
    """Retrieve relevant policy chunks using ChromaDB."""

    def __init__(self, vector_store: VectorStore):
        self.vector_store = vector_store

    
    def search(
        self,
        query: str,
        top_k: int = 3,
        document_ids: list[str] | None = None
    ) -> list[dict]:
        """Search for relevant chunks with optional document filtering."""

        if document_ids is None:
            return self.vector_store.search(
                query=query,
                top_k=top_k
            )

        return self.vector_store.search(
            query=query,
            top_k=top_k,
            document_ids=document_ids
        )

        
 
  
