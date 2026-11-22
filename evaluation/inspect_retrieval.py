import json

from app.main import get_rag_services

# Initialize the RAG components
hybrid_retriever, reranker, answer_generator = get_rag_services()

# Load evaluation questions
with open("evaluation/dataset.json", "r", encoding="utf-8") as file:
    dataset = json.load(file)

for item in dataset:

    question = item["question"]

    print("\n" + "=" * 80)
    print("QUESTION:", question)

    # Retrieve hybrid candidates
    candidates = hybrid_retriever.search(
        query=question,
        top_k=10,
        candidate_k=10
    )

    # Apply reranking
    results = reranker.rerank(
        query=question,
        documents=candidates,
        top_k=5
    )

    for rank, chunk in enumerate(results, start=1):
        print(f"\nRank: {rank}")
        print("Chunk ID:", chunk["chunk_id"])
        print("Page:", chunk["page_number"])
        print("Score:", chunk["rerank_score"])
        print("Content:", chunk["content"])