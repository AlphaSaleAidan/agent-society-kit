from decimal import Decimal, ROUND_HALF_UP

class Cart:
    def __init__(self):
        self.lines = []
        self.coupons = []

    def add(self, sku, price, qty=1):
        self.lines.append((sku, price, qty))

    def apply(self, code, pct):
        self.coupons.append((code, pct))

    def total(self):
        sub = sum(round(price * qty * (1 - sum(p for _, p in self.coupons) / 100), 2) for _, price, qty in self.lines)
        return float(Decimal(str(sub)).quantize(Decimal('0.01'), ROUND_HALF_UP))
