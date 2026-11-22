
from evaluation.metrics import (
    precision_at_k,
    recall_at_k,
    reciprocal_rank,
    hit_rate_at_k
)

retrieved = ["A", "D", "B"]
relevant = {"A", "B", "C"}

print("Precision@3:", precision_at_k(retrieved, relevant, 3))
print("Recall@3:", recall_at_k(retrieved, relevant, 3))
print("MRR:", reciprocal_rank(retrieved, relevant))
print("Hit Rate@3:", hit_rate_at_k(retrieved, relevant, 3))
