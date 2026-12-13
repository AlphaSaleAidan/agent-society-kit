guild: cli-script
Write `dedupe.py`, a command-line tool: `python3 dedupe.py <in.csv> <out.csv> [--key email]`.
It removes duplicate rows by the key column (default `email`), comparing keys trimmed and lower-cased, keeping the FIRST row seen,
keeps the header and original column order, and prints exactly `kept N, dropped M` to stdout. Missing input file: print an error
to stderr and exit 2. Unknown key column: stderr + exit 3. Standard library only. `leads.csv` is a sample.
