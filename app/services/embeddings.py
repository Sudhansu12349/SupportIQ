import math
import os
import time

from dotenv import load_dotenv
from google import genai
from google.genai import errors, types
from langchain_core.embeddings import Embeddings

load_dotenv()


class _GeminiLangChainEmbeddings(Embeddings):
    """LangChain-compatible wrapper around the Gemini Embeddings API."""

    def __init__(
        self,
        model_name: str = "gemini-embedding-001",
        output_dimensionality: int = 768,
        batch_size: int = 50,
    ):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is missing. Check your .env file."
            )

        self.client = genai.Client(api_key=api_key)
        self.model_name = model_name
        self.output_dimensionality = output_dimensionality
        self.batch_size = batch_size

    @staticmethod
    def _normalize(vector: list[float]) -> list[float]:
        norm = math.sqrt(sum(v * v for v in vector))
        if norm == 0.0:
            return vector
        return [v / norm for v in vector]

    def _embed_with_retry(
        self,
        contents: str | list[str],
        task_type: str,
    ) -> list[list[float]]:
        config = types.EmbedContentConfig(
            task_type=task_type,
            output_dimensionality=self.output_dimensionality,
        )

        delays = (0, 1.5, 3.0)
        for attempt, delay in enumerate(delays):
            if delay:
                time.sleep(delay)
            try:
                response = self.client.models.embed_content(
                    model=self.model_name,
                    contents=contents,
                    config=config,
                )
                return [
                    self._normalize(list(item.values))
                    for item in response.embeddings
                ]
            except errors.APIError as exc:
                if exc.code in (429, 503) and attempt < len(delays) - 1:
                    continue
                raise

        raise RuntimeError("Failed to generate embeddings from Gemini API.")

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []

        all_vectors: list[list[float]] = []
        for start in range(0, len(texts), self.batch_size):
            batch = texts[start : start + self.batch_size]
            all_vectors.extend(
                self._embed_with_retry(batch, task_type="RETRIEVAL_DOCUMENT")
            )
        return all_vectors

    def embed_query(self, text: str) -> list[float]:
        if not text or not text.strip():
            raise ValueError("Query cannot be empty.")

        vectors = self._embed_with_retry(text, task_type="RETRIEVAL_QUERY")
        return vectors[0]


class EmbeddingService:
    """Generate embeddings using the Gemini Embeddings API."""

    def __init__(
        self,
        model_name: str | None = None,
        output_dimensionality: int = 768,
    ):
        resolved_model = (
            model_name
            or os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001")
        )
        self.model = _GeminiLangChainEmbeddings(
            model_name=resolved_model,
            output_dimensionality=output_dimensionality,
        )

    def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        """Generate embeddings for document chunks."""
        if not texts:
            return []
        return self.model.embed_documents(texts)

    def generate_query_embedding(self, query: str) -> list[float]:
        """Generate embedding for a user query."""
        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")
        return self.model.embed_query(query)