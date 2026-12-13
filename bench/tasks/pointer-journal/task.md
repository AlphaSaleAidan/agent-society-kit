guild: web-app (hard)
Implement solve.py using Python 3 standard library. Read one JSON value from stdin and print one JSON value to stdout.
Input [document, operations]. Return [finalDocument, responses], one response per operation in order.
["read", pointer] responds with ["ok", snapshot]. Empty pointer denotes root; other pointers must start "/" and split on literal "/" retaining empty tokens. Decode ~1 to slash and ~0 to tilde once; every other tilde escape is invalid. No URI decoding.
Object tokens are exact keys. Array indices are ASCII canonical nonnegative decimal (no leading zeros except 0), in bounds. Traversal through a scalar, a missing key, or an invalid pointer responds ["error"] without changes.
["patch", pointer, value] requires an existing target (including root). Replace it with its merge-patched value and respond ["ok", snapshot of new target].
A non-object patch replaces the whole value. An object patch starts with the target object or an empty object, recursively merges each non-null member and deletes null-valued keys if present. Arrays are indivisible replacements. Snapshots never change retroactively.
