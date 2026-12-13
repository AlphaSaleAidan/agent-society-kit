from _cases import grade

CASES = [
    # task.md:3-7
    ("unchanged", [["a", "b", "c", "d", "e"], [], []], ["a", "b", "c", "d", "e"]),
    # task.md:3-7
    ("empty", [[], [], []], []),
    # task.md:3-7
    ("left prefix", [["a", "b", "c", "d", "e"], [[0, 0, ["z"]]], []], ["z", "a", "b", "c", "d", "e"]),
    # task.md:3-7
    ("right suffix", [["a", "b", "c", "d", "e"], [], [[5, 5, ["z"]]]], ["a", "b", "c", "d", "e", "z"]),
    # task.md:3-7
    ("left delete", [["a", "b", "c", "d", "e"], [[0, 5, []]], []], []),
    # task.md:3-7
    ("right delete", [["a", "b", "c", "d", "e"], [], [[1, 3, []]]], ["a", "d", "e"]),
    # task.md:3-7
    ("adjacent replace", [["a", "b", "c", "d", "e"], [[0, 1, ["A"]]], [[1, 2, ["B"]]]], ["A", "B", "c", "d", "e"]),
    # task.md:3-7
    ("same replacement", [["a", "b", "c", "d", "e"], [[1, 2, ["B"]]], [[1, 2, ["B"]]]], ["a", "B", "c", "d", "e"]),
    # task.md:3-7
    ("same deletion", [["a", "b", "c", "d", "e"], [[1, 2, []]], [[1, 2, []]]], ["a", "c", "d", "e"]),
    # task.md:3-7
    ("same insertion", [["a", "b", "c", "d", "e"], [[1, 1, ["z"]]], [[1, 1, ["z"]]]], ["a", "z", "b", "c", "d", "e"]),
    # task.md:3-7
    ("opposed insertions", [["a", "b", "c", "d", "e"], [[1, 1, ["l"]]], [[1, 1, ["r"]]]], ["a", {"base": [], "left": ["l"], "right": ["r"]}, "b", "c", "d", "e"]),
    # task.md:3-7
    ("start swap false", [["a", "b", "c", "d", "e"], [[1, 3, ["X"]]], [[1, 1, ["Y"]]]], ["a", "Y", "X", "d", "e"]),
    # task.md:3-7
    ("start swap true", [["a", "b", "c", "d", "e"], [[1, 1, ["Y"]]], [[1, 3, ["X"]]]], ["a", "Y", "X", "d", "e"]),
    # task.md:3-7
    ("end swap false", [["a", "b", "c", "d", "e"], [[1, 3, ["X"]]], [[3, 3, ["Y"]]]], ["a", "X", "Y", "d", "e"]),
    # task.md:3-7
    ("end swap true", [["a", "b", "c", "d", "e"], [[3, 3, ["Y"]]], [[1, 3, ["X"]]]], ["a", "X", "Y", "d", "e"]),
    # task.md:3-7
    ("interior swap false", [["a", "b", "c", "d", "e"], [[1, 3, ["X"]]], [[2, 2, ["Y"]]]], ["a", {"base": ["b", "c"], "left": ["X"], "right": ["b", "Y", "c"]}, "d", "e"]),
    # task.md:3-7
    ("interior swap true", [["a", "b", "c", "d", "e"], [[2, 2, ["Y"]]], [[1, 3, ["X"]]]], ["a", {"base": ["b", "c"], "left": ["b", "Y", "c"], "right": ["X"]}, "d", "e"]),
    # task.md:3-7
    ("overlap", [["a", "b", "c", "d", "e"], [[0, 2, ["L"]]], [[1, 3, ["R"]]]], [{"base": ["a", "b", "c"], "left": ["L", "c"], "right": ["a", "R"]}, "d", "e"]),
    # task.md:3-7
    ("nested deletion", [["a", "b", "c", "d", "e"], [[1, 4, []]], [[2, 3, []]]], ["a", {"base": ["b", "c", "d"], "left": [], "right": ["b", "d"]}, "e"]),
    # task.md:3-7
    ("chain", [["a", "b", "c", "d", "e"], [[0, 2, ["L"]], [3, 5, ["M"]]], [[1, 4, ["R"]]]], [{"base": ["a", "b", "c", "d", "e"], "left": ["L", "c", "M"], "right": ["a", "R", "e"]}]),
    # task.md:3-7
    ("equal split", [["a", "b", "c", "d", "e"], [[0, 2, ["x", "y"]]], [[0, 1, ["x"]], [1, 2, ["y"]]]], ["x", "y", "c", "d", "e"]),
    # task.md:3-7
    ("left equals base", [["a", "b", "c", "d", "e"], [[1, 2, ["b"]]], [[1, 2, ["z"]]]], ["a", "z", "c", "d", "e"]),
    # task.md:3-7
    ("right equals base", [["a", "b", "c", "d", "e"], [[1, 2, ["z"]]], [[1, 2, ["b"]]]], ["a", "z", "c", "d", "e"]),
    # task.md:3-7
    ("multiple conflicts", [["a", "b", "c", "d", "e"], [[0, 1, []], [4, 5, []]], [[0, 1, ["x"]], [4, 5, ["y"]]]], [{"base": ["a"], "left": [], "right": ["x"]}, "b", "c", "d", {"base": ["e"], "left": [], "right": ["y"]}]),
    # task.md:3-7
    ("literal empty line", [["a", "b", "c", "d", "e"], [], [[5, 5, [""]]]], ["a", "b", "c", "d", "e", ""]),
    # task.md:3-7
    ("bridge split deletions", [["a", "b", "c", "d", "e"], [[0, 1, []], [1, 2, []], [2, 3, []]], [[0, 3, []]]], ["d", "e"]),
]

grade(CASES)
