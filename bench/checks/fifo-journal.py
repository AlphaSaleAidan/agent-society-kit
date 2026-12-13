from _cases import grade

CASES = [
    # task.md:3-7
    ("empty", [], [[], []]),
    # task.md:3-7
    ("one buy", [["buy", 3, 100]], [[["3", "100"]], []]),
    # task.md:3-7
    ("distinct lots", [["buy", 1, 10], ["buy", 1, 10]], [[["1", "10"], ["1", "10"]], []]),
    # task.md:3-7
    ("partial 3,100,1,34", [["buy", 3, 100], ["sell", 1, 34]], [[["2", "200/3"]], [1]]),
    # task.md:3-7
    ("partial 3,100,2,66", [["buy", 3, 100], ["sell", 2, 66]], [[["1", "100/3"]], [-1]]),
    # task.md:3-7
    ("partial 2,1,1,1", [["buy", 2, 1], ["sell", 1, 1]], [[["1", "1/2"]], [1]]),
    # task.md:3-7
    ("partial 2,1,1,0", [["buy", 2, 1], ["sell", 1, 0]], [[["1", "1/2"]], [-1]]),
    # task.md:3-7
    ("partial 4,1,1,0", [["buy", 4, 1], ["sell", 1, 0]], [[["3", "3/4"]], [0]]),
    # task.md:3-7
    ("partial 4,3,1,0", [["buy", 4, 3], ["sell", 1, 0]], [[["3", "9/4"]], [-1]]),
    # task.md:3-7
    ("partial 7,0,2,10", [["buy", 7, 0], ["sell", 2, 10]], [[["5", "0"]], [10]]),
    # task.md:3-7
    ("full close", [["buy", 3, 11], ["sell", 3, 20]], [[], [9]]),
    # task.md:3-7
    ("fifo span", [["buy", 1, 50], ["buy", 3, 90], ["sell", 2, 100]], [[["2", "60"]], [20]]),
    # task.md:3-7
    ("fifo boundary", [["buy", 1, 50], ["buy", 3, 90], ["sell", 1, 0]], [[["3", "90"]], [-50]]),
    # task.md:3-7
    ("successive thirds", [["buy", 3, 100], ["sell", 1, 33], ["sell", 1, 33], ["sell", 1, 33]], [[], [0, 0, 0]]),
    # task.md:3-7
    ("forward split", [["buy", 2, 15], ["split", 3, 2]], [[["3", "15"]], []]),
    # task.md:3-7
    ("reverse split", [["buy", 1, 15], ["split", 1, 2]], [[["1/2", "15"]], []]),
    # task.md:3-7
    ("compose splits", [["buy", 1, 5], ["split", 2, 3], ["split", 9, 4]], [[["3/2", "5"]], []]),
    # task.md:3-7
    ("sell after split", [["buy", 2, 100], ["split", 3, 2], ["sell", 1, 40]], [[["2", "200/3"]], [7]]),
    # task.md:3-7
    ("fractional lot span", [["buy", 1, 10], ["buy", 3, 90], ["split", 1, 2], ["sell", 1, 20]], [[["1", "60"]], [-20]]),
    # task.md:3-7
    ("undo buy", [["buy", 1, 1], ["undo"]], [[], []]),
    # task.md:3-7
    ("undo sale", [["buy", 1, 1], ["sell", 1, 4], ["undo"]], [[["1", "1"]], []]),
    # task.md:3-7
    ("undo split", [["buy", 1, 1], ["split", 3, 2], ["undo"]], [[["1", "1"]], []]),
    # task.md:3-7
    ("undo empty", [["undo"], ["undo"]], [[], []]),
    # task.md:3-7
    ("branch history", [["buy", 2, 5], ["sell", 1, 3], ["undo"], ["buy", 1, 7], ["undo"], ["undo"]], [[], []]),
    # task.md:3-7
    ("split empty counts", [["buy", 1, 5], ["sell", 1, 4], ["split", 2, 1], ["undo"]], [[], [-1]]),
    # task.md:3-7
    ("large exact basis", [["buy", 2, "9007199254740993"], ["sell", 1, "4503599627370497"]], [[["1", "9007199254740993/2"]], [1]]),
]

grade(CASES)
