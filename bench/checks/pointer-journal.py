from _cases import grade

CASES = [
    # task.md:4
    ("root", [{"a": 1}, [["read", ""]]], [{"a": 1}, [["ok", {"a": 1}]]]),
    # task.md:4
    ("empty key", [{"": 0}, [["read", "/"]]], [{"": 0}, [["ok", 0]]]),
    # task.md:4
    ("nested empty", [{"": {"": 1}}, [["read", "//"]]], [{"": {"": 1}}, [["ok", 1]]]),
    # task.md:4
    ("single decode", [{"~1": 2}, [["read", "/~01"]]], [{"~1": 2}, [["ok", 2]]]),
    # task.md:4
    ("slash", [{"/": 3}, [["read", "/~1"]]], [{"/": 3}, [["ok", 3]]]),
    # task.md:4
    ("tilde", [{"~": 4}, [["read", "/~0"]]], [{"~": 4}, [["ok", 4]]]),
    # task.md:4
    ("literal percent", [{"%20": 5}, [["read", "/%20"]]], [{"%20": 5}, [["ok", 5]]]),
    # task.md:4
    ("object numeric key", [{"01": 6}, [["read", "/01"]]], [{"01": 6}, [["ok", 6]]]),
    # task.md:4
    ("reject bad", [{"a": [0]}, [["patch", "bad", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /#", [{"a": [0]}, [["patch", "/#", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:4
    ("reject /~", [{"a": [0]}, [["patch", "/~", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:4
    ("reject /~3", [{"a": [0]}, [["patch", "/~3", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /a/00", [{"a": [0]}, [["patch", "/a/00", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /a/-", [{"a": [0]}, [["patch", "/a/-", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /a/1", [{"a": [0]}, [["patch", "/a/1", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /a/+0", [{"a": [0]}, [["patch", "/a/+0", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /a/٠", [{"a": [0]}, [["patch", "/a/٠", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:5
    ("reject /a/0/x", [{"a": [0]}, [["patch", "/a/0/x", 1]]], [{"a": [0]}, [["error"]]]),
    # task.md:7
    ("root merge 0", [1, [["patch", "", {"a": None}]]], [{}, [["ok", {}]]]),
    # task.md:7
    ("root merge 1", [None, [["patch", "", {"a": {"b": None}}]]], [{"a": {}}, [["ok", {"a": {}}]]]),
    # task.md:7
    ("root merge 2", [{"a": 1}, [["patch", "", []]]], [[], [["ok", []]]]),
    # task.md:7
    ("root merge 3", [[], [["patch", "", None]]], [None, [["ok", None]]]),
    # task.md:7
    ("root merge 4", [{"a": {"x": 0, "y": 1}}, [["patch", "", {"a": {"x": None, "z": 2}}]]], [{"a": {"y": 1, "z": 2}}, [["ok", {"a": {"y": 1, "z": 2}}]]]),
    # task.md:7
    ("root merge 5", [{"a": [0]}, [["patch", "", {"a": [None]}]]], [{"a": [None]}, [["ok", {"a": [None]}]]]),
    # task.md:7
    ("root merge 6", [{"a": 1}, [["patch", "", {}]]], [{"a": 1}, [["ok", {"a": 1}]]]),
    # task.md:5-7
    ("array child and history", [[{"a": 1}], [["read", ""], ["patch", "/0", {"b": 2}], ["patch", "/0/a", None], ["read", "/0"]]], [[{"a": None, "b": 2}], [["ok", [{"a": 1}]], ["ok", {"a": 1, "b": 2}], ["ok", None], ["ok", {"a": None, "b": 2}]]]),
]

grade(CASES)
