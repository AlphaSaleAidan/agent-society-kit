# papercraft-diorama

A pop-up-book papercraft world in three.js: printed ground, cards that rise on hinges, a tilt-shift lens. Walk with arrows/WASD,
click to fold the world flat, drag to look around.

**Start:** `npx serve .` then open the address it prints (any static server works; three.js loads from the jsDelivr CDN).

**Change first:** the title card at the top of `index.html` (your name, one line, two buttons; it hides when "Take the tour" is pressed). `scene.js` builds the world (what stands where, colours, the camera path). `examples/` has two more worlds to
copy from. `lib/` is the papercraft kit itself; leave it as it is unless you mean to change how paper looks.

**Licence:** MIT, by xikhar (the `papercraft` project). Keep `LICENSE` with any copy. three.js is MIT.
