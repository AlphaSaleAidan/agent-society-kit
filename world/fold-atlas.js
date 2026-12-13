import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function type(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addFoldAtlas(H, C, guilds, seat) {
  const reader = seat.group.getObjectByName('Ada’s reader card');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.018, edgeWidth: 0.018, pxPerUnit: 112 };
  const ink = mix(C.ink, guilds.website.color, 0.2);
  const page = makeCard([[-2.23,0.16],[-2.08,0],[2.08,0],[2.23,0.16],[2.23,2.24],[-2.23,2.24]], {
    ...stock, seed: 19120, folds: [], paint(P) {
      P.fill(guilds.website.color);
      P.layer(g => D.rect(g,-2.14,0.07,4.28,2.10,0.08), C.wall);
      P.layer(g => {
        D.rect(g,-1.18,1.69,2.36,0.45,0.16);
        for (const x of [-1.72,1.72]) D.poly(g,[[x-0.24,1.88],[x,2.01],[x+0.24,1.88],[x,1.80]]);
      }, ink);
      type(P,'Fold Atlas',0,1.92,36,C.path);
      P.layer(g => {
        for (const x of [-1.04,1.04]) D.rect(g,x-0.88,0.49,1.76,0.15,0.07);
      }, C.gold);
      type(P,'Touch a tab to visit',0,0.29,26,ink);
    },
  });
  page.name = 'Fold Atlas endpaper';
  page.position.set(0,2.34,-0.037);
  page.rotation.x = Math.PI;
  reader.add(page);

  const clerk = makeCard([[-0.94,0],[0.94,0],[0.94,0.80],[0.80,0.91],[0.57,0.91],
    [0.57,1.09],[-0.57,1.09],[-0.57,0.91],[-0.80,0.91],[-0.94,0.80]], {
    ...stock, seed: 19121, back: 'mirror', paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,-0.50,0.48,1.00,0.55,0.04), C.path);
      P.layer(g => D.poly(g,[[-0.49,1.01],[0,0.65],[0.49,1.01]]), C.gold);
      P.layer(g => D.rect(g,-0.84,0.09,1.68,0.40,0.06), C.wall);
      type(P,'Clerk',0,0.29,36,ink);
    },
  });
  const herald = makeCard([[-0.94,0],[0.94,0],[0.94,0.86],[0.79,0.86],[0.79,1.17],
    [0.22,1.17],[0.22,0.85],[-0.94,0.85]], {
    ...stock, seed: 19122, back: 'mirror', paint(P) {
      P.fill(guilds.grader.color);
      P.layer(g => D.rect(g,-0.81,0.45,1.48,0.34,0.05), ink);
      P.layer(g => {
        D.rect(g,-0.61,0.48,0.46,0.20,0.02);
        D.rect(g,-0.04,0.48,0.46,0.20,0.02);
        D.poly(g,[[0.32,0.91],[0.69,0.95],[0.69,1.09],[0.32,1.09]]);
      }, C.gold);
      P.layer(g => {
        for (const x of [-0.61,-0.04]) D.poly(g,[[x,0.68],[x+0.23,0.53],[x+0.46,0.68]]);
      }, C.path);
      P.layer(g => D.rect(g,-0.84,0.05,1.68,0.37,0.06), C.path);
      type(P,'Herald',0,0.24,34,ink);
    },
  });
  clerk.name = 'Clerk atlas tab';
  herald.name = 'Herald atlas tab';
  clerk.position.set(-1.04,0.58,0.019);
  herald.position.set(1.04,0.58,0.019);
  page.add(clerk, herald);

  function pose() {
    // The tabs pack between the reader card and the shelf until the endpaper clears it.
    const lift = H.THREE.MathUtils.smoothstep(reader.rotation.x, 0.30, 1.44);
    clerk.rotation.x = herald.rotation.x = 0.88 * lift;
  }
  pose();
  return {
    pose,
    destination(mesh) {
      if (reader.rotation.x < 0.8) return null;
      if (mesh === clerk) return 'new';
      if (mesh === herald) return 'dispatch';
      return null;
    },
  };
}
