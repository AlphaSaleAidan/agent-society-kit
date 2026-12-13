# world: where your Agent Society lives

A papercraft pop-up town (xikhar/papercraft kit, MIT): one hall per guild, one paper figure per seat, seats glowing and
hopping when their jobs move on your ledger. Above it, the cloud world of Hitogami, the god figure (Ascend to heaven).

Run it: `node world/server.mjs 8972` and open http://127.0.0.1:8972/ (the server listens on localhost only).
"Flow map" in the bottom bar opens the n8n-style map of the whole flow (`../flow/`, served at `/flow/`).

## Env vars
- `SOCIETY_LEDGER_DIR`: the ledger folder (default `$SOCIETY_HOME/ledger`, else `~/.agent-society/ledger`). The newest
  `ledger-YYYYMMDD.jsonl` is read, last 80 events. No ledger: a quiet, empty town.
- `SOCIETY_THEME_DIR`: the active theme folder, served at `/theme/` (default `world/themes/default`).
- `SOCIETY_GOD_KEY` (8+ chars): turns on the god's build tools (raise / move / remove pieces, save `world.json`); open
  the link the server prints (`#key=...`). Off by default: those buttons are hidden.
- `SOCIETY_HITOGAMI_DIR`: his chat. Needs the key above and a folder with `oracle.py` + `chat.jsonl` (not shipped). Off by default.

## Layout and seats
`world.json` lists guilds, halls and seats. A seat's `key` is the seat name the `society` CLI writes on the ledger
(leader, intake, md-writer, builder, grader, sheriff, analyst, engineer, examiner, repair, upgrade): an event from that
seat lights that figure. `workspace` picks the desk built next to it (any `*.js` module here).

## Themes
`themes/default/theme.json` is the default look: `title`, `logo`, `palette` (paper colours), `guilds` (colour per guild),
`elements` (one entry per element: `hall:<id>`, `seat:<key>`, `god`, `sky`, `ground`). A theme folder holds its own
`theme.json` listing only what it changes, plus the files it names (they resolve inside that folder):
- colour: `{ "color": "#5c6fa8" }` (halls, seats, sky, ground); the god takes `{ "robe": "#..", "edge": "#.." }`
- image: `{ "texture": "art.svg" }` printed on a hall's front or on a seat's figure (png, jpg, webp, svg)
- module: `{ "module": "my-hall.js" }` replaces a hall; see `themes/night/workshop-hall.js`

Try it: `SOCIETY_THEME_DIR=world/themes/night node world/server.mjs 8972`.

## Static copy (no server)
Copy `world/*` to a folder, `flow/` to `<folder>/flow/`, the active theme to `<folder>/theme/`, and the ledger snapshot to
`<folder>/board.json` (`{ "source": "live", "modified": "...", "events": [...] }`). The shipped `config.json` keeps the
god's tools and chat off and points the board at `./board.json`.

## Files
- `scene.js` the town; `hitogami.js` the god and his heaven; `harness.js`, `papercraft/` the kit (MIT); `vendor/three`
- `server.mjs` the tiny local server; `bake.js` the (unused) baked-print loader: the kit prints live
