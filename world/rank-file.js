import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, text, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(text, 0, 0);
    g.restore();
  }, color);
}

export function addRankFile(H, C, plum, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 68, thickness: 0.052, edgeWidth: 0.036 };
  const ink = mix(plum, C.ink, 0.64);
  function binding(P) {
    P.fill(plum);
    P.layer(g => g.fillRect(0, 0.08, P.box.w, 0.23), ink);
    P.layer(g => g.fillRect(0, 1.14, P.box.w, 0.14), C.gold);
  }
  const file = prismFold([[0, 0], [5.8, 0], [5.8, -2.45], [0, -2.45]], {
    ...stock, print: stock, seed: 4920, h: 1.38,
    paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 0.6, 0.32, 4.6, 0.83, 0.14), C.gold);
        P.layer(g => D.rect(g, 0.78, 0.42, 4.24, 0.64, 0.08), C.path);
        lettering(P, 'Rank checks', 2.9, 0.74, 53, ink);
      }, binding, binding, binding],
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -2.74, 0.12, 5.48, 1, 0.18), C.wall);
        lettering(P, 'Search “book repair”', 0, 0.61, 46, ink);
        P.layer(g => {
          g.fillRect(-2.75, 1.28, 2.62, 0.18);
          g.fillRect(0.13, 1.28, 2.62, 0.18);
        }, C.gold);
      },
    },
  });
  file.name = 'SEO Guild rank file';
  file.position.x = 3.65;
  seat.group.rotation.y = 0;
  seat.pivot.add(file);

  const dates = [
    { day: '2 DEC', pages: ['Stitchery', 'Folio', 'Bindery'] },
    { day: '5 DEC', pages: ['Bindery', 'Stitchery', 'Folio'] },
  ];
  const stockSlips = dates.map(({ day, pages }, i) => {
    const slip = makeCard([[-1.32, 0], [1.32, 0], [1.32, 2.57], [1.13, 2.75],
      [0.54, 2.75], [0.37, 3.09], [-1.08, 3.09], [-1.32, 2.87]], {
      ...stock, seed: 4950 + i, paint(P) {
        P.fill(C.path);
        P.layer(g => g.fillRect(-1.32, 2.42, 2.64, 0.72), plum);
        lettering(P, day, -0.34, 2.76, 42, C.path);
        pages.forEach((page, row) => {
          const y = 1.98 - 0.72 * row, marked = page === 'Bindery';
          P.layer(g => D.rect(g, -1.22, y - 0.32, 2.44, 0.64, 0.08), marked ? ink : C.plaza);
          P.layer(g => D.ell(g, -0.92, y, 0.22, 0.22), marked ? C.gold : C.stone);
          lettering(P, String(row + 1), -0.92, y, 37, ink);
          lettering(P, page, 0.25, y, 35, marked ? C.path : ink);
        });
      },
    });
    slip.name = day;
    slip.position.set(i ? 1.43 : -1.43, stock.thickness, -0.14);
    file.userData.top.add(slip);
    return slip;
  });

  // The shop sign is a single die cut. The open centre lets the next roof show through.
  const arc = (r, start, span, n) => Array.from({ length: n }, (_, i) => {
    const a = start + span * i / (n - 1);
    return [Math.cos(a) * r, 1.94 + Math.sin(a) * r];
  });
  const loupe = makeCard([...arc(0.95, -1.28, 2 * Math.PI - 0.58, 32), [-0.28, 0], [0.28, 0]], {
    ...stock, seed: 4960, holes: [arc(0.58, 0, 2 * Math.PI * 31 / 32, 32)], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g, 0, 1.94, 0.75, 0.75), ink);
      P.layer(g => g.fillRect(-0.27, 0.19, 0.54, 0.46), plum);
    },
  });
  // The handle tucks behind the divider and folds with the later day's slip.
  loupe.position.set(0.70, 2.20, -0.07);
  loupe.rotation.z = -0.24;
  stockSlips[1].add(loupe);

  function follow(p) {
    file.userData.follow(p);
    stockSlips.forEach((slip, i) => {
      const raised = H.THREE.MathUtils.smoothstep(p, 0.43 + i * 0.07, 0.91 + i * 0.07);
      slip.rotation.x = -Math.PI / 2 + raised * 1.30;
    });
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
