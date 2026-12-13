import json
import re
import sys


def specificity(selector):
    tokens = iter(re.findall(r"::?[\w-]+|[.#][\w-]+|\[[\w-]+\]|[\w-]+|[(),]", selector))
    def branches():
        best = (0, 0, 0)
        score = [0, 0, 0]
        for token in tokens:
            if token in (",", ")"):
                best = max(best, tuple(score))
                score = [0, 0, 0]
                if token == ")":
                    break
            elif token in (":is", ":not", ":has", ":where"):
                next(tokens)
                nested = branches()
                if token != ":where":
                    score = [a + b for a, b in zip(score, nested)]
            elif token.startswith("#"):
                score[0] += 1
            elif token.startswith((".", "[", ":")) and not token.startswith("::"):
                score[1] += 1
            else:
                score[2] += 1
        return max(best, tuple(score))
    return branches()


def winner(layers, declarations):
    ranked = []
    for index, (selector, layer, important, value) in enumerate(declarations):
        order = len(layers) if layer is None else layers.index(layer)
        ranked.append((important, -order if important else order, specificity(selector), index, value))
    return max(ranked)[-1] if ranked else None


print(json.dumps(winner(*json.load(sys.stdin))))
