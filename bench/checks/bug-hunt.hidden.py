from datetime import datetime, timezone
from shop import store
from shop.dates import local_date
from shop.cart import Cart
def test_paging():
    store.ORDERS[:] = list(range(25))
    pages = store.page(1) + store.page(2) + store.page(3)
    assert pages == list(range(25)) and store.page(4) == []
def test_sydney(): assert local_date(datetime(2026, 12, 1, 22, 30, tzinfo=timezone.utc), 'Australia/Sydney') == '2026-12-02'
def test_naive_utc(): assert local_date(datetime(2026, 12, 1, 22, 30), 'Australia/Sydney') == '2026-12-02'
def test_la(): assert local_date(datetime(2026, 12, 2, 5, 0, tzinfo=timezone.utc), 'America/Los_Angeles') == '2026-12-01'
def test_coupon_total():
    c = Cart(); c.add('a', 19.95, 3); c.apply('SAVE15', 15); assert c.total() == 50.87
def test_three_lines():
    c = Cart(); [c.add(s, 19.95) for s in 'abc']; c.apply('SAVE15', 15); assert c.total() == 50.87
def test_no_coupon(): c = Cart(); c.add('a', 0.125); assert c.total() == 0.13
def test_coupon_once():
    c = Cart(); c.add('a', 100.0); c.apply('X', 10); c.apply('X', 10); assert c.total() == 90.0
def test_two_coupons_stack(): c = Cart(); c.add('a', 100.0); c.apply('X', 10); c.apply('Y', 5); assert c.total() == 85.0
def test_signatures():
    import inspect; assert list(inspect.signature(Cart.apply).parameters) == ['self', 'code', 'pct'] and list(inspect.signature(store.page).parameters) == ['n', 'size']
