
import json
from pathlib import Path

from app.main import get_rag_services

def main():
    hybrid_retriever, _, _ = get_rag_services()

    chunks = hybrid_retriever.bm25_retriever.chunks

    output_path = Path(__file__).parent / "all_chunks.json"

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(chunks, file, indent=2, ensure_ascii=False)

    print(f"Exported {len(chunks)} chunks.")
    print(f"Saved to: {output_path.resolve()}")

if __name__ == "__main__":
    main()
