import copy
import json
import re
import sys


def merge(target, patch):
    if not isinstance(patch, dict):
        return patch
    result = dict(target) if isinstance(target, dict) else {}
    for key, value in patch.items():
        if value is None:
            result.pop(key, None)
        else:
            result[key] = merge(result.get(key), value)
    return result


def solve(document, operations):
    root = {"": document}
    responses = []
    for action, pointer, *args in operations:
        parent, key = root, ""
        try:
            if pointer and not pointer.startswith("/"):
                raise ValueError()
            for token in pointer.split("/")[1:]:
                if re.search(r"~(?![01])", token):
                    raise ValueError()
                key_text = token.replace("~1", "/").replace("~0", "~")
                parent = parent[key]
                if isinstance(parent, list):
                    if not re.fullmatch(r"0|[1-9][0-9]*", key_text):
                        raise ValueError()
                    key = int(key_text)
                elif isinstance(parent, dict):
                    key = key_text
                else:
                    raise ValueError()
            target = parent[key]
            if action == "patch":
                parent[key] = merge(target, args[0])
            responses.append(["ok", copy.deepcopy(parent[key])])
        except (IndexError, KeyError, ValueError):
            responses.append(["error"])
    return [root[""], responses]


print(json.dumps(solve(*json.load(sys.stdin))))
