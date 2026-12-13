from decimal import Decimal
from invoice import total, lines, subtotal
def test_plain(): assert total([{"name": "a", "qty": 2, "price": 10.0}]) == 20.0
def test_zero(): assert lines([{"name": "a", "qty": 0, "price": 5.0}, {"name": "b", "qty": 1, "price": 1.0}]) == [("b", 1, 1.0)]
def test_disc_then_tax(): assert total([{"name": "a", "qty": 1, "price": 100.0}], discount_pct=10, tax_pct=8) == 97.2
def test_round_end(): assert total([{"name": "a", "qty": 3, "price": 0.335}], tax_pct=0) == 1.01
def test_half_up(): assert total([{"name": "a", "qty": 1, "price": 0.125}]) == 0.13
def test_signature():
    import inspect; assert list(inspect.signature(total).parameters) == ["items", "discount_pct", "tax_pct"]
