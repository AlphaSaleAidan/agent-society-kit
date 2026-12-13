import calendar
import json
import sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo


def expand(start, zone, freq, interval, weekdays, monthdays, count, until, excluded):
    local = datetime.fromisoformat(start)
    anchor = local.date()
    zone = ZoneInfo(zone)
    end = datetime.fromisoformat(until.replace("Z", "+00:00"))
    if freq == "W" and not weekdays:
        weekdays = [anchor.weekday()]
    if freq == "M" and not weekdays and not monthdays:
        monthdays = [anchor.day]
    result = []
    while count and local.date() <= end.date() + timedelta(days=1):
        days = (local.date() - anchor).days
        periods = {"D": days, "W": (days + anchor.weekday()) // 7,
                   "M": 12 * (local.year - anchor.year) + local.month - anchor.month}
        last = calendar.monthrange(local.year, local.month)[1]
        if (periods[freq] % interval == 0 and (not weekdays or local.weekday() in weekdays)
                and (not monthdays or local.day in monthdays or local.day - last - 1 in monthdays)):
            utc = local.replace(tzinfo=zone, fold=0).astimezone(timezone.utc)
            if utc <= end and utc.astimezone(zone).replace(tzinfo=None) == local:
                count -= 1
                stamp = utc.strftime("%Y-%m-%dT%H:%MZ")
                if stamp not in excluded:
                    result.append(stamp)
        local += timedelta(days=1)
    return result


print(json.dumps(expand(*json.load(sys.stdin))))
