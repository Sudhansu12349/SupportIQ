
import json
from pathlib import Path
from statistics import mean

from app.main import get_rag_services

from evaluation.metrics import (
    precision_at_k,
    recall_at_k,
    reciprocal_rank,
    hit_rate_at_k
)


# Configuration
K = 3
CANDIDATE_K = 10

DATASET_PATH = Path(__file__).parent / "dataset.json"


def load_dataset():
    with open(DATASET_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


def get_chunk_ids(documents):
    return [document["chunk_id"] for document in documents]


def evaluate_configuration(dataset, retrievers):

    results = {
        name: {
            "precision": [],
            "recall": [],
            "mrr": [],
            "hit_rate": []
        }
        for name in retrievers
    }

    unsupported_count = 0

    for item in dataset:

        question = item["question"]
        relevant = set(item["relevant_chunks"])

        print(f"\nEvaluating Q{item['id']}: {question}")

        # Unsupported questions are evaluated separately.
        if not relevant:
            if item["category"] != "unsupported":
                raise ValueError(
                    f"Q{item['id']} has no relevant chunks. "
                    "Please annotate it first."
                )

            unsupported_count += 1
            print("Skipped retrieval metrics: unsupported question.")
            continue

        for name, retriever in retrievers.items():

            documents = retriever(question)
            retrieved_ids = get_chunk_ids(documents)
            if item["id"] == 2:
               print("\n========== Q2 DEBUG ==========")
               print("Question:", question)
               print("Expected IDs:", relevant)
               print("Retrieved IDs:", retrieved_ids)
               print("Intersection:", set(retrieved_ids) & relevant)

            for doc in documents:
                print("\nChunk ID:", doc["chunk_id"])
                print("Content:", doc["content"][:300])

            metrics = results[name]

            metrics["precision"].append(
                precision_at_k(retrieved_ids, relevant, K)
            )

            metrics["recall"].append(
                recall_at_k(retrieved_ids, relevant, K)
            )

            metrics["mrr"].append(
                reciprocal_rank(retrieved_ids[:K], relevant)
            )

            metrics["hit_rate"].append(
                hit_rate_at_k(retrieved_ids, relevant, K)
            )

            print(f"  {name}: {retrieved_ids}")

    print("\n" + "=" * 75)
    print(f"RETRIEVAL EVALUATION RESULTS (K={K})")
    print("=" * 75)

    print(
        f"{'Configuration':<25}"
        f"{'Precision':>12}"
        f"{'Recall':>12}"
        f"{'MRR':>12}"
        f"{'Hit Rate':>12}"
    )

    for name, metrics in results.items():

        if not metrics["precision"]:
            print(f"\n{name}: No answerable questions evaluated.")
            continue

        print(
            f"{name:<25}"
            f"{mean(metrics['precision']):>12.3f}"
            f"{mean(metrics['recall']):>12.3f}"
            f"{mean(metrics['mrr']):>12.3f}"
            f"{mean(metrics['hit_rate']):>12.3f}"
        )

    print("=" * 75)
    print("Answerable questions:", len(dataset) - unsupported_count)
    print("Unsupported questions:", unsupported_count)


def main():

    dataset = load_dataset()

    print("Initializing SupportIQ retrieval components...")

    hybrid_retriever, reranker, _ = get_rag_services()
    print("\nACTUAL GENERATED CHUNK IDs:")
    for chunk in hybrid_retriever.bm25_retriever.chunks[:5]:
        print(chunk["chunk_id"])

    # Access the original ChromaDB retriever
    vector_retriever = hybrid_retriever.vector_retriever

    # Experiment A: Semantic search
    def semantic_search(query):
        return vector_retriever.search(query, top_k=K)

    # Experiment B: Hybrid search
    def hybrid_search(query):
        return hybrid_retriever.search(
            query,
            top_k=K,
            candidate_k=CANDIDATE_K
        )

    # Experiment C: Hybrid search + reranking
    def hybrid_reranking(query):
        candidates = hybrid_retriever.search(
            query,
            top_k=CANDIDATE_K,
            candidate_k=CANDIDATE_K
        )

        return reranker.rerank(
            query,
            candidates,
            top_k=K
        )

    retrievers = {
        "Semantic": semantic_search,
        "Hybrid": hybrid_search,
        "Hybrid + Reranking": hybrid_reranking
    }

    evaluate_configuration(dataset, retrievers)


if __name__ == "__main__":
    main()
