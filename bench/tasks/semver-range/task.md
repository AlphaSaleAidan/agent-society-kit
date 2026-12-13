guild: web-app (hard)
Write `semver_range.py` with `satisfies(version: str, range: str) -> bool` and `max_satisfying(versions: list[str], range: str) -> str | None`
following npm's node-semver rules for: exact, `=`, `>`, `>=`, `<`, `<=`, caret `^` (including `^0.x` and `^0.0.x`), tilde `~`, x-ranges
(`1.x`, `1.2.*`, `*`, empty string), hyphen ranges `1.2.3 - 2.3.4` (and partial upper bounds like `1.2 - 2.3`), space = AND, `||` = OR,
and prerelease tags (`1.2.3-beta.2`): prerelease ordering per semver 2.0, and a prerelease version only satisfies a range if some comparator
in the same set has the same major.minor.patch with a prerelease. Invalid versions raise ValueError. Standard library only.
