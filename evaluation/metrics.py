
def precision_at_k(retrieved, relevant, k):
    if k <= 0:
        raise ValueError("k must be positive.")

    retrieved_k = retrieved[:k]

    if not retrieved_k:
        return 0.0

    relevant_retrieved = sum(
        1 for chunk in retrieved_k
        if chunk in relevant
    )

    return relevant_retrieved / len(retrieved_k)


def recall_at_k(retrieved, relevant, k):
    if k <= 0:
        raise ValueError("k must be positive.")

    if not relevant:
        return 0.0

    retrieved_k = retrieved[:k]

    relevant_retrieved = sum(
        1 for chunk in retrieved_k
        if chunk in relevant
    )

    return relevant_retrieved / len(relevant)


def reciprocal_rank(retrieved, relevant):
    for rank, chunk in enumerate(retrieved, start=1):
        if chunk in relevant:
            return 1.0 / rank

    return 0.0


def hit_rate_at_k(retrieved, relevant, k):
    if k <= 0:
        raise ValueError("k must be positive.")

    return float(
        any(chunk in relevant for chunk in retrieved[:k])
    )
