import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letter(P, words, x, y, size, ink) {
  P.draw(g => {
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = ink;
    g.fillText(words, 0, 0, 228);
  });
}

export function addCanaryHandoff(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.044, edgeWidth: 0.032, pxPerUnit: 108 };
  const binding = mix(blue, C.ink, 0.55);
  const outline = [[0,0],[2.48,0],[2.65,0.18],[2.65,2.17],[2.47,2.46],
    [2.84,2.61],[2.47,2.78],[2.35,3.06],[2.07,3.23],[1.72,3.23],
    [1.45,3.10],[1.23,2.76],[0.86,2.63],[0,2.92]];

  function entry(P, side) {
    const done = side < 0, x = side * 1.32;
    P.fill(done ? C.gold : blue);
    P.layer(g => D.rect(g,x-1.17,0.13,2.34,2.25,0.13), C.path);
    P.layer(g => D.rect(g,x-0.91,1.69,1.82,0.49,0.08), binding);
    letter(P,done ? 'Done' : 'Next',x,1.93,39,C.path);
    P.layer(g => {
      D.rect(g,x-0.72,0.97,0.48,0.53,0.07);
      D.rect(g,x+0.27,0.97,0.43,0.53,0.07);
    }, C.timber);
    P.layer(g => D.rect(g,x-0.54,1.14,1.08,0.18,0.07), C.gold);
    letter(P,done ? 'Loft latch' : 'Lift and shut',x,0.76,39,binding);
    letter(P,done ? 'mended' : 'it twice',x,0.37,38,binding);
    P.layer(g => D.ell(g,side*2.03,2.87,0.11,0.11), binding);
  }
  const board = makeCard(outline, { ...stock, seed: 11620, paint: P => entry(P,1) });
  board.name = 'Scribe’s canary handoff';
  board.position.set(-3.10,0.06,1.54);
  seat.group.add(board);

  const braceHeight = 2.28;
  const brace = makeCard([[0.31,0],[2.35,0],[2.21,-braceHeight],[1.81,-braceHeight],
    [1.66,-1.88],[0.99,-1.88],[0.86,-braceHeight],[0.46,-braceHeight]], {
    ...stock, seed: 11621, folds: ['top'], paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,0.55,-1.68,1.54,1.44,0.10), blue);
      P.layer(g => D.rect(g,0.82,-0.65,1.0,0.16,0.05), C.gold);
    },
  });
  brace.position.set(0,braceHeight,-0.055);
  board.add(brace);
  const cover = makeCard(outline, {
    ...stock, seed: 11622, folds: ['left'], backRes: 1, back: P => entry(P,-1), paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g,[[0,2.84],[0.87,2.53],[1.46,2.68],[1.82,2.56],
        [1.69,2.24],[1.25,1.93],[0.86,1.88],[0.22,2.20],[0.59,2.20],[0,2.57]]), binding);
      P.layer(g => D.poly(g,[[0.43,2.52],[0.99,2.38],[1.53,2.50],[1.34,2.30],[0.94,2.18]]), C.wall);
      P.layer(g => D.ell(g,2.03,2.87,0.12,0.12), binding);
      P.layer(g => D.poly(g,[[2.45,2.46],[2.84,2.61],[2.47,2.76]]), C.timber);
      P.layer(g => D.rect(g,0.12,0.11,2.40,1.51,0.12), binding);
      letter(P,'Handoff',1.32,1.10,56,C.path);
      letter(P,'Open the bird',1.32,0.51,30,C.wall);
    },
  });
  cover.name = 'Canary cover';
  cover.position.z = 0.075;
  board.add(cover);

  const spring = new FlapSpring({ size: 0.43 });
  let lastRise;
  function pose() {
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(lastRise,0,1), pitch = 1.26 * rise;
    board.rotation.x = pitch - Math.PI / 2;
    brace.rotation.x = Math.PI - 2 * pitch;
    cover.rotation.y = -2.65 * rise * spring.p;
    H.renderer.shadowMap.needsUpdate = true;
  }
  pose();
  return {
    board,
    flip(reduced) {
      const next = 1 - spring.target;
      if (reduced) { spring.reset(next); pose(); }
      else spring.set(next);
      return next ? 'Practice handoff. The loft latch is mended. The next keeper lifts and shuts it twice to check it catches.'
        : 'The Scribe files the loft handoff for the next keeper.';
    },
    step(dt) {
      const moving = !spring.atRest;
      if (moving) spring.step(dt);
      if (moving || lastRise !== seat.p) pose();
    },
    reset() { spring.reset(); pose(); },
  };
}
