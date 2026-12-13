import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function verdictWalk(seats) {
  const judge = seats.find(s => s.workspace === 'blind-judging');
  const scores = seats.find(s => s.workspace === 'score-ribbons');
  if (!judge || !scores) return null;
  const x = judge.x + 3.6, z = judge.z + 0.18;
  const end = [scores.x + 3.65, scores.z + 0.20];
  const dx = end[0] - x, dz = end[1] - z;
  if (Math.abs(dx) < 5.7 && Math.abs(dz) < 4.6) return null;
  const side = Math.sign(dx) || 1;
  const knot = [x + side * 0.6, z + 3.1];
  const tails = [-1, 1].map(d => pathLine([[x + d * 1.27, z],
    [x + d * 1.25, z + 1.0], [x + d * 0.85, z + 2.05], knot]));
  // Counters face south. When moved into one column, the hem skirts both east or west walls.
  const under = Math.max(z, end[1]) + 3.35;
  const elbow = x + side * (Math.abs(dx) + 4.15);
  const middle = Math.abs(dx) < 5.7
    ? [[elbow, knot[1]], [elbow, end[1] + 2.75]]
    : [[x + dx * 0.46, under + 0.12], [end[0] - side * 0.85, under - 0.38]];
  const hem = pathLine([knot, ...middle, [end[0], end[1] + 1.38], end]);
  return { knot, tails, hem, dist: (px, pz) => Math.min(hem.dist(px, pz), ...tails.map(t => t.dist(px, pz))) };
}

function rosette(g, [x, z], C, red, binding) {
  const pleats = Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12, r = i % 2 ? 0.88 : 1.08;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  g.save();
  g.translate(x + 0.08, z + 0.12);
  g.fillStyle = C.timber;
  draw2.poly(g, pleats);
  g.translate(-0.08, -0.12);
  g.fillStyle = red;
  draw2.poly(g, pleats);
  g.fillStyle = binding;
  for (let i = 0; i < pleats.length; i += 2) draw2.poly(g, [[0, 0], pleats[i], pleats[i + 1]]);
  g.fillStyle = C.gold;
  draw2.ell(g, 0, 0, 0.64, 0.64);
  g.fillStyle = binding;
  draw2.poly(g, [[-0.42,0.02],[-0.28,-0.12],[-0.10,0.09],[0.28,-0.29],[0.42,-0.13],[-0.11,0.40]]);
  g.restore();
}

export function verdictWalkPrinter(sheet, C, red) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const binding = mix(red, C.ink, 0.55);
  let spare;
  return route => {
    if (!route) return;
    if (map.image === base) {
      spare ??= base.cloneNode();
      spare.getContext('2d').drawImage(base, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.lineJoin = 'round';
    for (const line of [...route.tails, route.hem]) {
      const span = line === route.hem ? 1.48 : 0.87;
      g.beginPath();
      line.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
      for (const [color, fraction] of [[binding, 1], [C.wall, 0.88], [red, 0.66]]) {
        g.strokeStyle = color;
        g.lineWidth = span * fraction;
        g.stroke();
      }
    }
    rosette(g, route.knot, C, red, binding);
    const [x, z] = route.hem.pts.at(-1);
    g.translate(x, z + 0.94);
    g.fillStyle = C.timber;
    draw2.rect(g, -0.86, -0.72, 1.80, 1.57, 0.12);
    g.fillStyle = C.path;
    draw2.rect(g, -0.92, -0.80, 1.80, 1.55, 0.12);
    g.fillStyle = red;
    g.fillRect(-0.91, -0.79, 1.78, 0.38);
    g.fillStyle = binding;
    g.font = 'bold 0.92px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('+1', 0, 0.22);
    g.restore();
    map.needsUpdate = true;
  };
}
