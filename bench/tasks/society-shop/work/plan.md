# Order: one-page site for Alder Street Cycles
> "Just a simple page so people can find us and call."

Facts are in `facts.json`. Use only those facts.

## Acceptance test
- A1. `python3 check_page.py index.html` prints `PASS`.
- A2. The phone number from facts.json is a tappable `tel:` link.
- A3. The page has a mobile viewport meta tag.
- A4. The page makes no requests to other sites except fonts.googleapis.com and fonts.gstatic.com.

## Steps
1. Write `index.html` (one file, inline CSS).
2. Prove every check.
