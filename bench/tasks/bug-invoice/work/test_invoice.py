from invoice import total, lines
def test_plain():
    assert total([{"name": "a", "qty": 2, "price": 10.0}]) == 20.0
def test_zero_qty_dropped():
    assert lines([{"name": "a", "qty": 0, "price": 5.0}]) == []
