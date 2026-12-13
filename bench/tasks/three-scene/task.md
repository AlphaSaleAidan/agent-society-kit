guild: studio (three.js scene)
Write `scene.js`, an ES module that exports `build(THREE)` returning `{scene, camera, update}` for a small paper-craft market stall:
a ground plane, a stall with a roof, at least 3 crates, and one hanging sign; warm key light plus ambient light.
- `camera` is a PerspectiveCamera aimed at the stall; `update(t)` moves only from `t` (seconds), never from Date.now/performance.now/Math.random,
  so a frame is reproducible; the sign sways with t
- every Mesh has a `name`; no external loads (textures, fonts, models); no imports (THREE is passed in)
A stub harness `check.mjs` is provided so you can run `node check.mjs` (it uses a tiny fake THREE).
