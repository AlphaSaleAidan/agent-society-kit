ORDERS = []

def add(order):
    ORDERS.append(order)

def page(n, size=10):
    """Orders for page n (1-based)."""
    start = (n - 1) * size - (1 if n > 1 else 0)
    return ORDERS[start:start + size]
