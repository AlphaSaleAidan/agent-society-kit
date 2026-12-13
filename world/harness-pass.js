import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

const punches = [
  { label: 'Review', outline: [[-0.23,0],[0.23,0],[0.61,0.49],[0,1.19],[-0.61,0.49]],
    message: 'The Code Reviewer reads the harness change and marks the first punch.' },
  { label: 'Sloth scan', outline: [[-0.24,0],[0.24,0],[0.67,0.45],[0.67,0.60],[0.30,0.98],[-0.30,0.98],[-0.67,0.60],[-0.67,0.45]],
    message: 'The Sloth Monitor scans the same change. Two punches travel with it.' },
  { label: 'Merge', outline: [[-0.22,0],[0.22,0],[0.22,0.57],[0.59,0.83],[0.42,1.14],[0,0.87],[-0.42,1.14],[-0.59,0.83],[-0.22,0.57]],
    message: 'Safe-PR merges the reviewed branch. The Scribe records what changed and why.' },
];

function printType(P, words, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0);
    g.restore();
  }, color);
}

export function addHarnessPass(H, C, guild, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.043, edgeWidth: 0.028, pxPerUnit: 84 };
  const binding = mix(guild, C.ink, 0.58);
  const stand = platform({ ...stock, print: stock, seed: 9380, w: 5.7, d: 2.2, h: 0.87,
    facePts: [[-2.85,0],[-2.39,0],[-2.18,0.2],[2.18,0.2],[2.39,0],[2.85,0],[2.85,0.87],[-2.85,0.87]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-2.53,0.27,5.06,0.49,0.15), C.plaza);
        printType(P,'Tap to punch',0,0.52,40,C.ink);
      },
      deck(P) {
        P.fill(guild);
        P.layer(g => D.rect(g,-2.67,0.2,5.34,1.78,0.1), binding);
        P.layer(g => {
          for (const x of [-1.76,0,1.76]) D.poly(g,[[x-0.25,0.34],[x+0.25,0.34],[x,0.62]]);
        }, C.gold);
      },
      support(P) {
        P.fill(binding);
        P.layer(g => g.fillRect(-2.37,-0.62,4.74,0.16), guild);
      },
    },
  });
  stand.name = 'Harness pass punch desk';
  stand.position.x = 3.9;
  seat.pivot.add(stand);

  const centers = [-1.76,0,1.76];
  const crease = 0.40;
  const ticket = [[-2.69,0],[2.69,0],[2.69,0.88],[2.46,1.05],[2.69,1.24],[2.69,2.50],
    [2.46,2.72],[-2.46,2.72],[-2.69,2.50],[-2.69,1.24],[-2.46,1.05],[-2.69,0.88]];
  const pass = makeCard(ticket, { ...stock, seed: 9387,
    holes: punches.map(({ outline }, i) => outline.map(([x,y]) => [centers[i] + x, crease + y])),
    paint(P) {
      P.fill(C.plaza);
      P.layer(g => D.rect(g,-2.49,2.13,4.98,0.43,0.12), binding);
      printType(P,'Harness pass',0,2.35,39,C.path);
      P.layer(g => {
        for (const x of [-0.88,0.88]) for (const y of [0.26,0.69,1.12,1.55]) g.fillRect(x-0.035,y,0.07,0.24);
      }, C.timber);
      punches.forEach(({label}, i) => printType(P,label,centers[i],1.83,35,C.ink));
    },
  });
  pass.name = 'Three-punch practice pass';
  pass.position.set(0,0.07,-1.12);
  stand.userData.deck.add(pass);

  const tabs = punches.map(({ outline, label }, i) => {
    const plug = makeCard(outline, { ...stock, seed: 9388+i, paint(P) {
      P.fill(guild);
      P.layer(g => D.poly(g,outline.map(([x,y]) => [x*0.80,0.51+(y-0.51)*0.80])), binding);
      P.layer(g => D.ell(g,0,0.48,0.17,0.17), C.gold);
    } });
    plug.name = label + ' punch';
    plug.position.set(centers[i],crease,0.035);
    pass.add(plug);
    return { plug, spring: new FlapSpring({size: 0.27}) };
  });

  let stage = 0;
  function pose(p) {
    stand.userData.follow(p);
    const up = H.THREE.MathUtils.smoothstep(p,0.1,1);
    pass.rotation.x = Math.PI / 2 - up * (Math.PI / 2 + 0.38);
    for (const {plug, spring} of tabs) plug.rotation.x = up * spring.p * 1.84;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      stage = (stage + 1) % (punches.length + 1);
      tabs.forEach(({spring}, i) => {
        if (reduced) spring.reset(Number(i < stage));
        else spring.set(Number(i < stage));
      });
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return stage ? punches[stage-1].message : 'A fresh practice pass is ready for the Code Reviewer.';
    },
    step(dt) {
      if (tabs.every(({spring}) => spring.atRest)) return;
      for (const {spring} of tabs) spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
