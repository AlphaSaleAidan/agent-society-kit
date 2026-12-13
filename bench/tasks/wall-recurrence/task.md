guild: cli-script (hard)
Implement solve.py using Python 3 standard library. Read one JSON value from stdin and print one JSON value to stdout.
Input [startLocal, IANAzone, frequency, positiveInterval, weekdays, monthdays, count, inclusiveUntilUTC, excludedUTC]. Return UTC timestamps chronologically in YYYY-MM-DDTHH:MMZ format. Input timestamps have minute precision.
Generate local calendar dates on or after start, always at its wall-clock time. D activates every interval-th day from start, W every interval-th Monday-based week containing or following start's week, M every interval-th calendar month from start's month (anchor remains fixed).
Apply both filters by intersection. Weekdays use Monday=0. Positive monthdays count from 1, negative ones backwards from -1=last. Duplicates never duplicate results. Empty filters are unrestricted except W defaults empty weekdays to start weekday and M with both filters empty defaults to start day number. Missing dates are skipped.
Use zoneinfo rules: nonexistent wall times are skipped without consuming count; ambiguous wall times select the earlier UTC instant.
Stop at count valid occurrences or inclusiveUntilUTC, whichever comes first. Remove excluded UTC instants after counting. Input spans at most five years.
