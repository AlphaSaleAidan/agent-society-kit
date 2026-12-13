def lines(items):
    return [(i["name"], i["qty"], i["price"]) for i in items]

def subtotal(items):
    return sum(round(q * p, 2) for _, q, p in lines(items))

def total(items, discount_pct=0, tax_pct=0):
    s = subtotal(items)
    taxed = s * (1 + tax_pct / 100)
    return round(taxed - s * discount_pct / 100, 2)
