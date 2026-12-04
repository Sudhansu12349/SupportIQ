import re

_STOPWORDS = frozenset({
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "in", "on", "at", "to", "for", "of", "with", "by", "from", "as",
    "into", "about", "that", "this", "these", "those", "it", "its",
    "i", "me", "my", "we", "our", "you", "your", "they", "their",
    "do", "does", "did", "can", "could", "will", "would", "should",
    "may", "might", "must", "have", "has", "had", "and", "or", "but",
    "if", "then", "so", "not", "no", "what", "when", "where", "who",
    "which", "how", "why", "please", "tell", "give",
})


class Reranker:
    """Lightweight pure-Python reranker combining lexical coverage and hybrid rank."""

    def __init__(self, model_name: str = "lightweight-hybrid"):
        self.model_name = model_name

    @staticmethod
    def _tokenize(text: str) -> list[str]:
        return re.findall(r"[a-z0-9]+", text.lower())

    @staticmethod
    def _stem(token: str) -> str:
        return token[:5] if len(token) > 5 else token

    def _score(self, query_tokens: list[str], doc_text: str, rank_index: int) -> float:
        doc_tokens = self._tokenize(doc_text)
        if not doc_tokens or not query_tokens:
            return 0.0

        doc_token_set = set(doc_tokens)
        doc_stem_set = {self._stem(t) for t in doc_tokens}

        content_tokens = [t for t in query_tokens if t not in _STOPWORDS]
        active_tokens = content_tokens if content_tokens else query_tokens
        unique_query_tokens = list(dict.fromkeys(active_tokens))

        matched = 0.0
        for token in unique_query_tokens:
            if token in doc_token_set:
                matched += 1.0
            elif len(token) >= 5 and self._stem(token) in doc_stem_set:
                matched += 0.8

        term_coverage = matched / len(unique_query_tokens)

        bigram_coverage = 0.0
        if len(active_tokens) >= 2:
            doc_bigrams = set(zip(doc_tokens, doc_tokens[1:]))
            query_bigrams = list(zip(active_tokens, active_tokens[1:]))
            bigram_hits = sum(1 for bg in query_bigrams if bg in doc_bigrams)
            bigram_coverage = bigram_hits / len(query_bigrams)

        rank_signal = 1.0 / (rank_index + 1)
        if term_coverage > 0.0:
            score = (
                (0.55 * term_coverage)
                + (0.20 * bigram_coverage)
                + (0.25 * rank_signal)
            )
        else:
            score = 0.05 * rank_signal

        return round(min(score, 1.0), 4)

    def rerank(
        self,
        query: str,
        documents: list[dict],
        top_k: int = 3,
    ) -> list[dict]:
        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")

        if top_k <= 0:
            raise ValueError("top_k must be positive.")

        if not documents:
            return []

        query_tokens = self._tokenize(query)
        reranked_documents = []

        for index, document in enumerate(documents):
            result = document.copy()
            result["rerank_score"] = float(
                self._score(query_tokens, document.get("content", ""), index)
            )
            reranked_documents.append(result)

        reranked_documents.sort(
            key=lambda x: x["rerank_score"],
            reverse=True,
        )

        return reranked_documents[:top_k]