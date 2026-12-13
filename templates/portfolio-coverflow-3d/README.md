# portfolio-coverflow-3d

A one-page portfolio: a one-screen name hero that ends on an index of the projects (click one to jump the deck to it), a 3D coverflow deck of projects (drag, click a side card, arrow keys, or the buttons), and a slow WebGL colour-field background drawn with three.js. Next.js 16 + React 19.

![1440](shots/1440.jpg)

## Run it

```bash
npm i && npm run dev
```

Open http://localhost:3000. Production check: `npm run build && npm start`.

## Change these first

1. **Projects**: `src/lib/projects.js`. One object per card (title, tagline, year, role, tags). The cover is generated from `art` (`kind`: waves, grid, rings, stack or sun, plus two colours). For a real cover, put an image in `public/covers/` and add `image: "/covers/<file>.webp"`.
2. **Name, copy, email**: `src/app/page.jsx` (hero, `EMAIL`, footer) and the title/description in `src/app/layout.jsx`.
3. **Colours**: the variables at the top of `src/app/globals.css`. The WebGL background reads `--paper`, `--accent` and `--teal`, so it re-themes itself.
4. **Favicon**: `src/app/icon.svg`.
5. **Case study links**: the deck's "Read the case study" button points at `#<slug>`. Point it at your own pages.

## How it works

- `src/components/Deck.jsx`: each card is placed by its distance from the active card (`place(d)`: slide, push back, turn, shrink). Dragging feeds a fractional distance, so cards follow the finger, then snap.
- `src/components/HeroIndex.jsx`: the project list at the bottom of the hero. It scrolls to the deck and sends a `deck:go` event that turns the deck to that card.
- `src/components/ShaderBg.jsx`: one full-screen plane with a small fragment shader (two drifting soft colour fields, faint grain, fading to the paper colour at the bottom). With "reduce motion" switched on it draws one still frame. Without WebGL the page keeps a flat background.

## Licence

- Code and placeholder art: ours, free to use in your projects.
- three.js: MIT. Next.js: MIT. React: MIT.
- Fonts: Bricolage Grotesque and IBM Plex Sans, loaded through `next/font/google`, both SIL Open Font License (OFL).
