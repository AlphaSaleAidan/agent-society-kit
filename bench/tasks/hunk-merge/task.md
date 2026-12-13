guild: cli-script (hard)
Implement solve.py using Python 3 standard library. Read one JSON value from stdin and print one JSON value to stdout.
Input [baseLines, leftHunks, rightHunks]. Lines are opaque strings. Each hunk [start,end,replacementLines] replaces the zero-based half-open base slice. Each side is sorted and nonoverlapping, with at most one insertion per offset per side. Return an array of merged lines and conflict objects.
Group hunks by transitive overlap across sides. Nonempty ranges overlap if their intersection has positive length. An insertion overlaps another insertion at the same offset or a range strictly containing the offset. Touching endpoints otherwise commute.
Process groups in base order; an insertion at a range start comes first. Keep untouched base slices between groups.
For each group, render each side independently on the smallest covering base slice, preserving unchanged lines between that side's hunks. At tied start offsets apply insertion before range.
Emit the shared rendering if equal, otherwise if one rendering equals the base slice emit the other. Otherwise emit one object {"base":baseSlice,"left":leftRendering,"right":rightRendering}. Never concatenate adjacent conflicts.
