from pathlib import Path

from langchain_chroma import Chroma
from langchain_core.documents import Document


class VectorStore:
    """Manage persistent document embeddings using ChromaDB."""

    def __init__(
        self,
        embedding_model,
        persist_directory: str = "chroma_db",
        collection_name: str = "supportiq_policies",
    ):
        self.persist_directory = str(Path(persist_directory))

        self.vector_store = Chroma(
            collection_name=collection_name,
            embedding_function=embedding_model,
            persist_directory=self.persist_directory,
        )

    def add_chunks(self, chunks: list[dict]) -> None:
        """Convert chunks into LangChain Documents and store them."""
        if not chunks:
            return

        documents = []
        ids = []

        for chunk in chunks:
            metadata = {
                "source": chunk["source"],
                "page_number": chunk["page_number"],
                "chunk_id": chunk["chunk_id"],
            }

            if "document_id" in chunk:
                metadata["document_id"] = chunk["document_id"]

            if "company_id" in chunk:
                metadata["company_id"] = chunk["company_id"]

            document = Document(
                page_content=chunk["content"],
                metadata=metadata,
            )

            documents.append(document)
            ids.append(chunk["chunk_id"])

        self.vector_store.add_documents(
            documents=documents,
            ids=ids,
        )

    def backfill_company_id(self, default_company_id: str = "comp_default") -> int:
        """Tag legacy chunks lacking company_id without re-embedding."""
        stored_data = self.vector_store.get(include=["metadatas"])
        ids = stored_data.get("ids") or []
        metadatas = stored_data.get("metadatas") or []

        ids_to_update = []
        updated_metadatas = []

        for chunk_id, metadata in zip(ids, metadatas):
            if metadata is not None and "company_id" not in metadata:
                patched = dict(metadata)
                patched["company_id"] = default_company_id
                ids_to_update.append(chunk_id)
                updated_metadatas.append(patched)

        if ids_to_update:
            self.vector_store._collection.update(
                ids=ids_to_update,
                metadatas=updated_metadatas,
            )

        return len(ids_to_update)

    def get_all_chunks(self) -> list[dict]:
        """Retrieve all stored chunks from ChromaDB."""
        stored_data = self.vector_store.get(
            include=["documents", "metadatas"]
        )

        contents = stored_data.get("documents") or []
        metadatas = stored_data.get("metadatas") or []
        ids = stored_data.get("ids") or []

        chunks = []

        for content, metadata, chunk_id in zip(
            contents, metadatas, ids
        ):
            chunks.append({
                "content": content,
                "source": metadata["source"],
                "page_number": metadata["page_number"],
                "chunk_id": metadata.get("chunk_id", chunk_id),
                "document_id": metadata.get("document_id"),
                "company_id": metadata.get("company_id", "comp_default"),
            })

        return chunks

    def search(
        self,
        query: str,
        top_k: int = 3,
        document_ids: list[str] | None = None,
        company_id: str | None = None,
    ) -> list[dict]:
        """Search using semantic similarity with optional company and document filtering."""
        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")

        if top_k <= 0:
            raise ValueError("top_k must be positive.")

        if document_ids is not None and not document_ids:
            return []

        conditions = []
        if company_id is not None:
            conditions.append({"company_id": company_id})

        if document_ids is not None:
            if len(document_ids) == 1:
                conditions.append({"document_id": document_ids[0]})
            else:
                conditions.append({"document_id": {"$in": document_ids}})

        if not conditions:
            search_filter = None
        elif len(conditions) == 1:
            search_filter = conditions[0]
        else:
            search_filter = {"$and": conditions}

        results = self.vector_store.similarity_search_with_score(
            query,
            k=top_k,
            filter=search_filter,
        )

        chunks = []

        for document, score in results:
            chunks.append({
                "content": document.page_content,
                "source": document.metadata["source"],
                "page_number": document.metadata["page_number"],
                "chunk_id": document.metadata["chunk_id"],
                "document_id": document.metadata.get("document_id"),
                "company_id": document.metadata.get("company_id"),
                "similarity_distance": float(score),
            })

        return chunks

    def delete_by_document_id(self, document_id: str) -> None:
        """Permanently delete all chunks for a document."""
        self.vector_store.delete(
            where={"document_id": document_id}
        )
    def delete_by_company_id(self, company_id: str) -> None:
        """Permanently delete all chunks belonging to a company."""
        self.vector_store.delete(
            where={"company_id": company_id}
        )
    