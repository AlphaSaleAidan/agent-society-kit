from _cases import grade

CASES = [
    # task.md:3-6
    ("specificity 0", [[], [["#x", None, False, "winner"], [".a", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 1', [[], [['x', None, False, 'later'], ['.a', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 2", [[], [["x", None, False, "winner"], ["*", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 3', [[], [['#x', None, False, 'later'], ['[x]#a', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 4", [[], [[".c.d.e", None, False, "winner"], [".a.b", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 5', [[], [['article p', None, False, 'later'], ['a>b>c', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 6", [[], [[":is(#b,.c).d", None, False, "winner"], ["#a", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 7', [[], [[':where(#id.x)', None, False, 'later'], ['a', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 8", [[], [["p.x", None, False, "winner"], [":not(.a,.b)", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 9', [[], [[':has(p, #i)', None, False, 'later'], ['.x#i', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 10", [[], [["p.a", None, False, "winner"], [":where(:is(#x)).a", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 11', [[], [[':is(.x, a.b)', None, False, 'later'], ['.a.b', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 12", [[], [[".x", None, False, "winner"], [":not(:where(#x),p)", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 13', [[], [['::before', None, False, 'later'], ['.x', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 14", [[], [["a b c", None, False, "winner"], ["a::before", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 15', [[], [['[id]', None, False, 'later'], ['#a', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 16", [[], [["a:focus", None, False, "winner"], [":hover", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 17', [[], [['.a+.b', None, False, 'later'], ['.a~.b.c', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 18", [[], [["#x.a", None, False, "winner"], [":is(.a.b.c,#x)", None, False, "later"]]], "winner"),
    # task.md:3-6
    ('specificity 19', [[], [['a, #x', None, False, 'later'], ['#y.a', None, False, 'winner']]], 'winner'),
    # task.md:3-6
    ("specificity 20", [[], [[":is(.b,.c).d.e", None, False, "winner"], [".a.a", None, False, "later"]]], "winner"),
    # task.md:3-7
    ("order tie", [["first", "later"], [["x", None, False, "one"], ["y", None, False, "two"]]], "two"),
    # task.md:3-7
    ("normal layer", [["first", "later"], [["*", "later", False, "a"], ["#id", "first", False, "b"]]], "a"),
    # task.md:3-7
    ("normal unlayered", [["first", "later"], [["*", None, False, "a"], ["#id", "later", False, "b"]]], "a"),
    # task.md:3-7
    ("important layer", [["first", "later"], [["*", "first", True, "a"], ["#id", "later", True, "b"]]], "a"),
    # task.md:3-7
    ("important unlayered", [["first", "later"], [["*", "later", True, "a"], ["#id", None, True, "b"]]], "a"),
    # task.md:3-7
    ("priority", [["first", "later"], [["*", "first", True, "a"], ["#id", None, False, "b"]]], "a"),
    # task.md:3-7
    ("no declarations", [["first", "later"], []], None),
]

grade(CASES)
