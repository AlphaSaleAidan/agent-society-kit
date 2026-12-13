# restaurant-onepage

A one-page site for a pizzeria or small restaurant: a full-bleed dark hero with the dish drawn large and the name set big over it, a menu laid out like a printed menu (two columns, dotted leaders, prices), an oven and back-room story, hours with today marked, a drawn street map, and a "Call to order" bar that sticks to the bottom of the screen on phones. One HTML file, no build step.

**Everything about the business is made up and must be replaced before you publish:** the name (Pepperwood Pizza), the address (41 Copper Kettle Way, Fernvale), the phone number ((555) 555-0147, a 555 test number), the opening hours, the menu and every price. The town and streets on the map are invented too.

![1440 wide](shots/1440.jpg)

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static server works, or just open `index.html` in a browser.

## Change these first

1. **Name, phone, address**: search `index.html` for `Pepperwood`, `555`, `Copper Kettle Way`, `Lantern Avenue`, `Birch Street` and `Fernvale`. They also sit in the `<script type="application/ld+json">` block in the `<head>` (what search engines read).
2. **Menu**: the "The menu" section. Each dish is one `<li>`: name in `<b>`, price in `<s>`, description in `<em>`. Groups are in two columns; move whole `<div class="grp">` blocks between them to balance the lengths.
3. **Hours**: the list in "Hours and directions" **and** the `H=[...]` list in the last `<script>` (day 0 = Monday). Set `TZ` to the restaurant's time zone.
4. **Colours**: the `:root{...}` block at the top of the `<style>` (`--tomato` is the call-to-action colour, `--kraft` the menu paper, `--basil` the hours section).
5. **Pictures**: `img/pie.svg` (hero), `img/oven.svg` and `img/map.svg` are drawn illustrations. Keep them, or swap in your own photos (a top-down photo of a pie on a dark surface works best in the hero; a transparent PNG cut-out looks best of all). Replace the map with a real map image and move the pin (`.pin` `left`/`top` in the CSS) onto your building.

## Licence

- Page code and the illustrations in `img/`: ours, free to use in your projects (personal or commercial), no credit needed.
- Fonts, loaded from Google Fonts, both under the SIL Open Font License 1.1:
  - **Big Shoulders Display** (headings, prices, the name)
  - **Newsreader** (body text and menu descriptions)
