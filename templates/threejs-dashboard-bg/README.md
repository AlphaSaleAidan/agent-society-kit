# Pulseboard

A service health dashboard with selectable uptime history, hourly latency trends, resolved incidents and regional checks. The three.js point field follows the selected days and ripples at incidents.

**Start** — Run `npx serve .` and open the printed URL. No build step. Three.js loads from jsDelivr.

**Change first** — Edit `data/tickers.json` or set `endpoint` in `app.js`. Supply a UTC end-of-day `snapshot` and 90 days of resolved `incidents` with UTC start, minutes, severity (degraded or outage), title and detail. Only outage minutes reduce uptime. Services need name, status, p50, p95 and 24 hourly medians oldest first in milliseconds. Regions need name, code, status and ms. Status accepts operational, degraded or outage. Adjust colours in `style.css`.

**Licence** — Free to use in your projects. Three.js is MIT.
