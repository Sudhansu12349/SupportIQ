
from app.services.bm25_retriever import BM25Retriever


def test_dynamic_bm25_indexing():

    retriever = BM25Retriever()

    # Initially, the index is empty
    assert retriever.search("assessment duration") == []

    # Add the first document
    hcl_chunks = [
        {
            "chunk_id": "hcl_page_1_chunk_1",
            "document_id": "hcl123",
            "source": "HCL Campus Brochure.pdf",
            "page_number": 1,
            "content": (
                "HCL recruitment assessment duration "
                "is mentioned in this document."
            )
        }
    ]

    retriever.add_chunks(hcl_chunks)

    # Add two more documents dynamically
    additional_chunks = [
        {
            "chunk_id": "policy_page_1_chunk_1",
            "document_id": "policy123",
            "source": "Warranty Policy.pdf",
            "page_number": 1,
            "content": (
                "Warranty replacement refund and "
                "product repair policy."
            )
        },
        {
            "chunk_id": "handbook_page_1_chunk_1",
            "document_id": "handbook123",
            "source": "Employee Handbook.pdf",
            "page_number": 1,
            "content": (
                "Employee leave attendance and "
                "workplace guidelines."
            )
        }
    ]

    retriever.add_chunks(additional_chunks)

    # Verify all three documents are indexed
    assert len(retriever.chunks) == 3

    # Search across all documents
    results = retriever.search(
        query="assessment duration",
        top_k=3
    )

    assert len(results) > 0
    assert results[0]["document_id"] == "hcl123"


def test_document_specific_bm25_search():

    chunks = [
        {
            "chunk_id": "hcl_1",
            "document_id": "hcl123",
            "source": "HCL Brochure.pdf",
            "page_number": 1,
            "content": "HCL recruitment assessment duration."
        },
        {
            "chunk_id": "policy_1",
            "document_id": "policy123",
            "source": "Warranty Policy.pdf",
            "page_number": 1,
            "content": "Warranty replacement refund policy."
        },
        {
            "chunk_id": "handbook_1",
            "document_id": "handbook123",
            "source": "Employee Handbook.pdf",
            "page_number": 1,
            "content": "Employee leave attendance guidelines."
        }
    ]

    retriever = BM25Retriever(chunks)

    results = retriever.search(
        query="assessment duration",
        top_k=5,
        document_ids=["hcl123"]
    )

    assert len(results) > 0

    for result in results:
        assert result["document_id"] == "hcl123"
