import json
import sys
from fractions import Fraction


def journal(events):
    lots, gains, history = [], [], []
    for action, *args in events:
        if action == "undo":
            if history:
                lots, gains = history.pop()
            continue
        history.append((lots.copy(), gains.copy()))
        units, cents = map(int, args)
        if action == "buy":
            lots.append((Fraction(units), Fraction(cents)))
        elif action == "split":
            ratio = Fraction(units, cents)
            lots = [(qty * ratio, basis) for qty, basis in lots]
        else:
            gain = Fraction(cents)
            while units:
                qty, basis = lots[0]
                take = min(units, qty)
                cost = basis * take / qty
                gain -= cost
                units -= take
                if take == qty:
                    lots.pop(0)
                else:
                    lots[0] = (qty - take, basis - cost)
            rounded = int(abs(gain) + Fraction(1, 2))
            gains.append(-rounded if gain < 0 else rounded)
    return [[[str(qty), str(basis)] for qty, basis in lots], gains]


print(json.dumps(journal(json.load(sys.stdin))))
