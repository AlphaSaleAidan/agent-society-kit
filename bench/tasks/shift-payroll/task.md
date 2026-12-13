guild: data (hard)
Implement solve.py using Python 3 standard library. Read one JSON value from stdin and print one JSON value to stdout.
Input an unordered list of [employee, localDate YYYY-MM-DD, startMinuteSinceMidnight, durationMinutes, hourlyRateInIntegerCents]. Shifts for one person never overlap, duration 1..1440. Use civil minutes, with 1440 minutes in every day.
For each person allocate minutes chronologically, splitting at midnight. Day and Monday-through-Sunday week counters include every worked minute across rates and shifts; breaks count for neither.
Classify each minute by minutes already worked: double if daily >=720, else overtime if daily >=480 or weekly >=2400, else regular. Premiums never stack.
Pay at that minute's rate times 1, 1.5 or 2 divided by 60. Sum exact pay per employee-week then round to nearest cent, half up, once.
Output [employee, MondayDate, regularMinutes, overtimeMinutes, doubleMinutes, payCents] rows for worked weeks sorted by employee then date ascending.
