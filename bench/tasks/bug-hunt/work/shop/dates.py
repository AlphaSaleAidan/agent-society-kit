from datetime import datetime, timezone
from zoneinfo import ZoneInfo

def local_date(ts_utc: datetime, tz: str) -> str:
    """Calendar date (YYYY-MM-DD) of a UTC timestamp in the customer's time zone."""
    return ts_utc.replace(tzinfo=ZoneInfo(tz)).date().isoformat()
