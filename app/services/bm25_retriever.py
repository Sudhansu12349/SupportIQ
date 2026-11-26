import re
from rank_bm25 import BM25Okapi


class BM25Retriever:
    """Retrieve relevant document chunks using dynamic BM25 search."""

    def __init__(self, chunks: list[dict] | None = None):
        self.chunks = []
        self.bm25 = None

        if chunks is not None:
            if not chunks:
                raise ValueError("Chunks cannot be empty.")

            self.add_chunks(chunks)

    @staticmethod
    def _tokenize(text: str) -> list[str]:
        """Convert text into lowercase word tokens."""
        return re.findall(r"\b\w+\b", text.lower())

    def add_chunks(self, new_chunks: list[dict]) -> None:
        """Add new chunks and rebuild the BM25 index."""
        if not new_chunks:
            return

        self.chunks.extend(new_chunks)

        self.tokenized_corpus = [
            self._tokenize(chunk["content"])
            for chunk in self.chunks
        ]

        self.bm25 = BM25Okapi(self.tokenized_corpus)

    def search(
        self,
        query: str,
        top_k: int = 3,
        document_ids: list[str] | None = None,
        company_id: str | None = None,
    ) -> list[dict]:
        """Retrieve relevant chunks, optionally filtered by company and document IDs."""
        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")

        if top_k <= 0:
            raise ValueError("top_k must be positive.")

        if self.bm25 is None:
            return []

        tokenized_query = self._tokenize(query)

        if not tokenized_query:
            return []

        scores = self.bm25.get_scores(tokenized_query)

        results = []

        for index, score in enumerate(scores):
            if score <= 0:
                continue

            chunk = self.chunks[index]

            if company_id is not None:
                if chunk.get("company_id", "comp_default") != company_id:
                    continue

            if document_ids is not None:
                if chunk.get("document_id") not in document_ids:
                    continue

            result = chunk.copy()
            result["bm25_score"] = float(score)

            results.append(result)

        results.sort(
            key=lambda item: item["bm25_score"],
            reverse=True,
        )

        return results[:top_k]