# bakery-landing

A one-page site for a local bakery: hero with a live "open now / closed" line, what's on the counter, a price list, the times each bake comes out of the oven, an about block, hours with today highlighted, a map card, FAQs and a sticky call bar on phones. One HTML file, no build step.

**Everything about the business is made up and must be replaced before you publish:** the name (Crumb), the address (128 Juniper Row, Fernvale), the phone number ((555) 555-0123, a 555 test number), the opening hours, the bake times, the menu and every price.

![1440 wide](shots/1440.jpg)

## Run it

```bash
npx serve .
```

Then open the address it prints (usually http://localhost:3000). Any static server works, or just open `index.html` in a browser.

## Change these first

1. **Name, phone, address**: search `index.html` for `Crumb`, `555`, `Juniper Row` and `Fernvale`. They also sit in the `<script type="application/ld+json">` block in the `<head>` (what search engines read).
2. **Hours**: the table in the "Hours and directions" section **and** the `H=[...]` list in the last `<script>` (day 0 = Monday). Set `TZ` to the shop's time zone.
3. **Colours**: the `:root{...}` line at the top of the `<style>` block (`--accent` is the brand colour, `--paper` the background).
4. **Pictures**: `img/hero.svg`, `img/about.svg` and `img/map.svg` are drawn illustrations. Replace them with real photos (same file names, or update the `src`), and swap the map for a real one.
5. **Bake times**: the "Today's bake" list. Change the times and items to match your day, or delete the section. If you add real customer reviews later, only use ones you have permission to quote.
6. "Order ahead" buttons point at `#order` (the price list). Point them at your ordering page if there is one.

## Licence

- Page code and the illustrations in `img/`: ours, free to use in your projects (personal or commercial), no credit needed.
- Fonts, loaded from Google Fonts, both under the SIL Open Font License 1.1:
  - **Bricolage Grotesque** (headings)
  - **Figtree** (body text)
