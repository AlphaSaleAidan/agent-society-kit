import calendar, time
from datetime import datetime, timezone

def iso(s):
    """'2026-12-02T01:40:51Z' -> epoch seconds, or None."""
    if not s:
        return None
    try:
        return calendar.timegm(time.strptime(s[:19], '%Y-%m-%dT%H:%M:%S'))
    except ValueError:
        return None

def short(s, now):
    """Ledger short time 'MM-DDTHH:MM' (no year) -> epoch; picks the year that keeps it not in the future."""
    try:
        y = datetime.fromtimestamp(now, timezone.utc).year
        for year in (y, y - 1):
            t = calendar.timegm(time.strptime(f'{year}-{s[:11]}', '%Y-%m-%dT%H:%M'))
            if t <= now + 86400:
                return t
    except (ValueError, TypeError):
        pass
    return None
