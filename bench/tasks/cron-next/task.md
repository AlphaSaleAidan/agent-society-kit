guild: cli-script (hard)
Write `cronnext.py` exposing `next_run(expr: str, after: datetime) -> datetime`: the first time strictly after `after` (naive UTC,
minute precision, seconds dropped) that matches a 5-field cron expression. Support `*`, numbers, ranges `a-b`, lists `a,b`, steps
`*/n` and `a-b/n`, month names JAN-DEC and day names SUN-SAT (case-insensitive), 7 = Sunday, and standard cron day semantics:
when BOTH day-of-month and day-of-week are restricted (neither is `*`), a day matches if EITHER matches. Invalid expressions raise
ValueError. It must answer within 1 second even for `0 0 29 2 *` (next Feb 29). Standard library only.
