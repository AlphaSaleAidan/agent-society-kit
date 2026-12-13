import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addScribeInkwell(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.065, pxPerUnit: 64 };
  const ink = mix(blue, C.ink, 0.32);
  const plan = [[0, 0], [3.2, 0], [3.85, -0.65], [3.85, -2.20],
    [3.2, -2.85], [0, -2.85], [-0.65, -2.20], [-0.65, -0.65]];
  const sides = P => {
    P.fill(blue);
    P.layer(g => {
      g.fillRect(0, 0, P.box.w, 0.28);
      g.fillRect(0, 1.95, P.box.w, 0.27);
    }, ink);
    P.layer(g => g.fillRect(0, 1.95, P.box.w, 0.10), C.gold);
  };
  const face = P => {
    sides(P);
    P.layer(g => D.poly(g, [[0.18, 0.57], [0.36, 0.40], [2.84, 0.40],
      [3.02, 0.57], [3.02, 1.61], [2.84, 1.78], [0.36, 1.78], [0.18, 1.61]]), C.wall);
    P.layer(g => g.fillRect(0.51, 0.62, 2.18, 0.36), C.timber);
    P.layer(g => {
      g.save();
      g.translate(1.60, 1.14);
      g.scale(0.01, -0.01);
      g.font = 'bold 54px Georgia, serif';
      g.textAlign = 'center';
      g.fillText('SCRIBE', 0, 0, 252);
      g.restore();
    }, ink);
  };
  const well = prismFold(plan, {
    ...stock, h: 2.22, seed: 1231, print: stock,
    holes: { 0: [[[0.59, 0.71], [2.61, 0.71], [2.61, 0.89], [0.59, 0.89]]] },
    paints: { wall: plan.map((_, i) => i === 0 ? face : sides), roof(P) {
      P.fill(blue);
      P.layer(g => D.ell(g, 0, 1.425, 1.42, 1.08), ink);
      P.layer(g => D.ell(g, 0, 1.425, 1.22, 0.90), C.gold);
      P.layer(g => D.ell(g, 0, 1.425, 1.06, 0.74), ink);
    } },
  });
  well.name = 'Scribe’s inkwell';
  well.position.set(3.05, 0, 0);
  seat.pivot.add(well);

  // Two vanes meet at the shaft. Their uninked join is a lengthwise crease.
  const quill = new H.THREE.Group();
  const barbs = [
    [[0, 0], [-0.12, 0.42], [-0.12, 1.08], [-0.64, 1.49], [-0.85, 2.06],
      [-0.45, 1.87], [-0.96, 2.43], [-1.02, 3.07], [-0.62, 2.80],
      [-0.98, 3.43], [-0.80, 4.11], [-0.47, 4.67], [0, 5.12]],
    [[0, 0], [0.13, 0.41], [0.13, 1.19], [0.53, 1.64], [0.79, 2.26],
      [0.44, 2.10], [0.87, 2.81], [0.87, 3.45], [0.54, 3.16],
      [0.73, 3.89], [0.46, 4.53], [0, 5.12]],
  ];
  barbs.forEach((outline, i) => {
    const sign = i === 0 ? -1 : 1;
    const vane = makeCard(outline, {
      ...stock, seed: 1241 + i, back: 'mirror', folds: (x, y, u) => x === 0 && u === 0,
      paint(P) {
        P.fill(i === 0 ? C.wall : mix(C.gold, C.wall, 0.57));
        P.layer(g => {
          for (const [y, width] of [[1.45, 0.50], [2.20, 0.77], [3.02, 0.74], [3.83, 0.52]]) {
            D.poly(g, [[0, y], [sign * width, y + 0.66], [sign * width * 0.81, y + 0.69], [0, y + 0.20]]);
          }
        }, i === 0 ? C.stone : C.gold);
        P.layer(g => D.poly(g, [[0, 0], [sign * 0.12, 0.42], [sign * 0.09, 1.42], [0, 4.82]]), ink);
      },
    });
    vane.rotation.y = sign * 0.30;
    quill.add(vane);
  });
  const socket = new H.THREE.Group();
  quill.rotation.z = -0.48;
  socket.add(quill);
  well.userData.top.add(socket);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    well.userData.follow(p);
    socket.rotation.x = -Math.PI / 2 + 1.39 * H.THREE.MathUtils.smoothstep(p, 0.56, 1);
  };
  figure.userData.follow(seat.p);
}
