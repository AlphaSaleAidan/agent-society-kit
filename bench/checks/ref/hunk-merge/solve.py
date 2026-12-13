import json
import sys


def overlap(a, b):
    start, end = a[:2]
    low, high = b[:2]
    if start == end and low == high:
        return start == low
    if start == end:
        return low < start < high
    if low == high:
        return start < low < end
    return max(start, low) < min(end, high)


def render(base, start, end, edits):
    result = []
    for low, high, lines in sorted(edits):
        result.extend(base[start:low])
        result.extend(lines)
        start = high
    return result + base[start:end]


def merge(base, left, right):
    pending = [(side, h) for side, hunks in enumerate([left, right]) for h in hunks]
    groups = []
    while pending:
        group = [pending.pop()]
        for side, h in group:
            linked = [p for p in pending if p[0] != side and overlap(h, p[1])]
            group.extend(linked)
            pending = [p for p in pending if p not in linked]
        groups.append((min(h[0] for _, h in group), max(h[1] for _, h in group), group))
    result = []
    cursor = 0
    for start, end, group in sorted(groups):
        result.extend(base[cursor:start])
        original = base[start:end]
        a, b = [render(base, start, end, [h for s, h in group if s == side]) for side in (0, 1)]
        if a == b or b == original:
            result.extend(a)
        elif a == original:
            result.extend(b)
        else:
            result.append(dict(base=original, left=a, right=b))
        cursor = end
    return result + base[cursor:]


print(json.dumps(merge(*json.load(sys.stdin))))
