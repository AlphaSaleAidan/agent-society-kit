import json
import sys
from collections import defaultdict
from datetime import date, timedelta


def payroll(shifts):
    days = defaultdict(int)
    weeks = defaultdict(lambda: [0, 0, 0, 0])
    for employee, stamp, start, duration, rate in sorted(shifts):
        day = date.fromisoformat(stamp)
        for offset in range(duration):
            current = day + timedelta(days=(start + offset) // 1440)
            row = weeks[employee, current - timedelta(days=current.weekday())]
            daily = days[employee, current]
            if daily >= 720:
                band = 2
            elif daily >= 480 or sum(row[:3]) >= 2400:
                band = 1
            else:
                band = 0
            row[band] += 1
            row[3] += rate * (2 + band)
            days[employee, current] += 1
    return [[employee, monday.isoformat(), *row[:3], (row[3] + 60) // 120]
            for (employee, monday), row in sorted(weeks.items())]


print(json.dumps(payroll(json.load(sys.stdin))))
