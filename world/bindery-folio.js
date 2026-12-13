import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const width = 2.55, shoulder = 3.65;

function letter(P, words, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(width / 2, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `bold ${size}px Georgia, serif`;
    g.fillText(words, 0, 0, 222);
    g.restore();
  }, ink);
}

export function addBinderyFolio(H, C, clay, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 80, thickness: 0.055, edgeWidth: 0.034 };
  const umber = mix(C.ink, clay, 0.17);
  function book(P) {
    P.layer(g => D.poly(g, [[0.24,2.26],[0.96,2.13],[1.27,1.97],[1.58,2.13],[2.31,2.26],
      [2.31,1.35],[1.59,1.25],[1.27,1.11],[0.96,1.25],[0.24,1.35]]), C.gold);
    P.layer(g => D.poly(g, [[0.36,2.46],[0.96,2.33],[1.20,2.17],[1.20,1.39],[0.95,1.50],[0.36,1.61]]), C.wall);
    P.layer(g => D.poly(g, [[1.35,2.17],[1.59,2.33],[2.19,2.46],[2.19,1.61],[1.60,1.50],[1.35,1.39]]), C.path);
  }
  function stitches(P) {
    for (const [x, ink] of [[0.23, clay], [1.36, umber]]) {
      P.layer(g => D.rect(g, x, 1.03, 0.95, 1.52, 0.10), ink);
    }
    P.layer(g => {
      for (const y of [1.26,1.73,2.20]) {
        D.ell(g, 0.92, y, 0.12, 0.12);
        D.ell(g, 1.63, y + 0.12, 0.12, 0.12);
      }
    }, C.timber);
    P.layer(g => {
      for (const y of [1.26,1.73,2.20])
        D.poly(g, [[0.90,y-0.06],[1.64,y+0.06],[1.66,y+0.18],[0.92,y+0.06]]);
    }, C.gold);
  }
  function shop(P) {
    P.layer(g => D.poly(g, [[0.29,1.02],[0.29,2.02],[1.27,2.68],[2.26,2.02],[2.26,1.02]]), umber);
    P.layer(g => D.rect(g, 0.49, 1.02, 1.57, 0.94, 0.03), C.path);
    P.layer(g => {
      g.fillRect(1.37, 1.02, 0.46, 0.78);
      g.fillRect(0.66, 1.30, 0.50, 0.43);
    }, clay);
    P.layer(g => D.ell(g, 1.27, 2.17, 0.16, 0.16), C.gold);
  }

  const pages = [
    { title: 'Bindery', foot: 'Book repair', base: clay, panel: umber, type: C.path, art: book },
    { title: 'Repairs', foot: 'Spine stitching', base: C.stone, panel: C.path, type: umber, art: stitches },
    { title: 'Visit', foot: 'Sat 9–12', base: C.gold, panel: C.wall, type: umber, art: shop },
  ];
  const folds = pages.map(({ title, foot, base, panel, type, art }, i) => {
    const tab = 0.13 + 0.79 * i;
    const page = makeCard([[0,0],[width,0],[width,shoulder],[tab+0.7,shoulder],
      [tab+0.64,shoulder+0.28],[tab+0.10,shoulder+0.28],[tab,shoulder],[0,shoulder]], {
      ...stock, seed: 5700 + i, folds: ['bottom', ...(i ? ['left'] : []), ...(i < 2 ? ['right'] : [])],
      paint(P) {
        P.fill(base);
        P.layer(g => D.rect(g, 0.12, 0.14, 2.31, 3.38, 0.10), panel);
        letter(P, title, 2.98, 53, type);
        art(P);
        P.layer(g => g.fillRect(0.51, 0.88, 1.53, 0.06), C.gold);
        letter(P, foot, 0.51, 33, type);
      },
    });
    page.name = 'Bindery · ' + title;
    return page;
  });

  // Alternate the spine on the back and front faces so the shut leaves nest like a Z.
  const [cover, middle, end] = folds;
  cover.position.set(1.22, 0, 0.26);
  middle.position.set(width, 0, -stock.thickness);
  end.position.set(width, 0, stock.thickness);
  cover.add(middle);
  middle.add(end);
  seat.group.rotation.y = 0;
  seat.pivot.add(cover);

  let spread = 0, target = 0;
  function pose(p) {
    const shown = spread * H.THREE.MathUtils.smoothstep(p, 0.92, 1);
    middle.rotation.y = Math.PI - shown * (Math.PI - 0.52);
    end.rotation.y = -middle.rotation.y - 0.25 * shown;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { spread = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Bindery repairs book spines. Its visit page gives Saturday hours, nine until noon.'
        : 'The Bindery home page. Tap the book to unfold the repair and visit pages.';
    },
    step(dt) {
      if (spread === target) return;
      spread = H.THREE.MathUtils.damp(spread, target, 7, dt);
      if (Math.abs(spread - target) < 0.001) spread = target;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
