import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function typeWalk(seats) {
  const rewriter = seats.find(seat => seat.workspace === 'rewrite-case');
  const benchmark = seats.find(seat => seat.workspace === 'timing-bench');
  if (!rewriter || !benchmark) return null;

  const start = [rewriter.x + 3.68, rewriter.z];
  const benchX = benchmark.x + 3.56;
  const side = Math.sign(benchX - start[0]) || 1;
  const end = [benchX - side * 2.65, benchmark.z - 1.85];
  if (side * (end[0] - start[0]) < 2.8) {
    if (Math.abs(rewriter.z - benchmark.z) < 4.6) return null;
    const rim = Math.max(start[0] + 2.92, benchX + 2.65) + 1.1;
    return pathLine([start, [start[0] + 0.64, start[1] + 0.55], [rim, start[1] + 0.55],
      [rim, benchmark.z + 1.1], [benchX + 0.85, benchmark.z + 0.86], [benchX, benchmark.z]]);
  }
  // Leave the type case by its front apron. The samples enter the timing bench from its side.
  return pathLine([start, [start[0] + side * 0.65, start[1] + 0.51],
    [start[0] + side * 2.32, start[1] + 0.51], [end[0] - side * 1.14, end[1]], end]);
}

function printSort(g, letter, x, z, C, ink) {
  g.save();
  g.translate(x, z);
  g.fillStyle = C.timber;
  draw2.rect(g, -0.49, -0.42, 1.04, 0.99, 0.08);
  g.fillStyle = C.path;
  draw2.rect(g, -0.54, -0.55, 1.04, 1.00, 0.08);
  g.fillStyle = ink;
  g.save();
  g.scale(0.01, 0.01);
  g.font = 'bold 104px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText(letter, -2, 29);
  g.restore();
  // The notch on a type sort tells the compositor which way the letter sits.
  draw2.poly(g, [[-0.54, 0.06], [-0.40, 0.18], [-0.54, 0.27]]);
  g.restore();
}

export function typeWalkPrinter(sheet, C, red) {
  const map = sheet.material.map, master = map.image;
  const { width, height } = sheet.geometry.parameters;
  const ink = mix(red, C.ink, 0.64);
  let spare;
  return route => {
    if (!route) return;
    if (map.image === master) {
      spare ??= master.cloneNode();
      spare.getContext('2d').drawImage(master, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d'), pts = route.pts;
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.beginPath();
    pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [color, span] of [[C.timber, 1.22], [C.gold, 1.10], [ink, 0.89]]) {
      g.lineWidth = span;
      g.strokeStyle = color;
      g.stroke();
    }
    const lengths = pts.slice(1).map(([x, z], i) => Math.hypot(x - pts[i][0], z - pts[i][1]));
    const length = lengths.reduce((sum, n) => sum + n, 0);
    let i = 0, walked = 0;
    for (const [index, letter] of [...'ink'].entries()) {
      const at = length - (2.72 - index) * Math.min(1.20, length / 3.5);
      while (i < lengths.length - 1 && walked + lengths[i] < at) walked += lengths[i++];
      const t = (at - walked) / lengths[i];
      printSort(g, letter, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, C, ink);
    }
    g.restore();
    map.needsUpdate = true;
  };
}
