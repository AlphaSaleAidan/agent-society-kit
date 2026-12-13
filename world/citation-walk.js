import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function citationWalk(seats) {
  const catalogue = seats.find(s => s.workspace === 'source-catalogue');
  const desk = seats.find(s => s.workspace === 'plan-desk');
  if (!catalogue || !desk) return null;
  const start = [catalogue.x + 3.05, catalogue.z], end = [desk.x + 3.15, desk.z];
  const dx = end[0] - start[0];
  if (Math.hypot(dx, end[1] - start[1]) < 2) return null;
  // If the desks line up front to back, run beside the nearer building to reach its front.
  if (Math.abs(dx) < 5 && Math.abs(end[1] - start[1]) > 4) {
    const side = Math.max(start[0], end[0]) + 3.8;
    return pathLine([start, [start[0], start[1] + 1.5], [side, start[1] + 2.3],
      [side, end[1] + 2.3], [end[0], end[1] + 1.5], end]);
  }
  const apron = Math.max(start[1], end[1]) + 2.65;
  return pathLine([start, [start[0], start[1] + 1.1], [start[0] + dx * 0.22, apron],
    [end[0] - dx * 0.22, apron], [end[0], end[1] + 1.1], end]);
}

function citationSlip(g, C, x, z, angle, word, ink) {
  g.save();
  g.translate(x, z);
  g.rotate(angle);
  const outline = [[-1.10, -0.84], [0.77, -0.84], [1.10, -0.51], [1.10, 0.84], [-1.10, 0.84]];
  g.translate(0.06, 0.10);
  g.fillStyle = C.timber;
  draw2.poly(g, outline);
  g.translate(-0.06, -0.10);
  g.fillStyle = C.path;
  draw2.poly(g, outline);
  g.fillStyle = ink;
  g.fillRect(-1.10, -0.84, 0.20, 1.68);
  draw2.poly(g, [[0.77, -0.84], [1.10, -0.51], [0.77, -0.51]]);
  g.fillStyle = C.ink;
  g.font = 'bold 52px Georgia, serif';
  g.save();
  g.scale(0.01, 0.01);
  g.fillText(word, -73, -1, 159);
  g.restore();
  g.fillStyle = ink;
  g.fillRect(-0.74, 0.22, 1.42, 0.12);
  g.fillRect(-0.74, 0.48, 0.85, 0.12);
  g.restore();
}

export function citationWalkPrinter(sheet, C, blue) {
  const map = sheet.material.map, original = map.image;
  const { width, height } = sheet.geometry.parameters;
  const cloth = mix(C.greenB, C.ink, 0.30);
  let spare;
  return route => {
    if (!route) return;
    // The earlier lane printers restore the page on each edit. Protect their blank master
    // if both those lanes disappeared while the catalogue and clipboard still stand.
    if (map.image === original) {
      spare ??= original.cloneNode();
      spare.getContext('2d').drawImage(original, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.beginPath();
    route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [ink, span] of [[C.timber, 1.84], [C.gold, 1.68], [cloth, 1.38]]) {
      g.strokeStyle = ink;
      g.lineWidth = span;
      g.stroke();
    }
    // Space the three slips by distance along the ribbon even after a desk moves.
    const marks = [['SOURCE', cloth], ['PAGE', C.timber], ['PLAN', blue]];
    const lengths = route.pts.slice(1).map(([x, z], i) => Math.hypot(x - route.pts[i][0], z - route.pts[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    let edge = 0, distance = 0;
    for (const [i, [word, ink]] of marks.entries()) {
      if (total < 8 && i !== 1) continue;
      const target = total * (0.25 + 0.25 * i);
      while (edge < lengths.length - 1 && distance + lengths[edge] < target) distance += lengths[edge++];
      const [ax, az] = route.pts[edge], [bx, bz] = route.pts[edge + 1];
      const t = (target - distance) / (lengths[edge] || 1);
      const angle = Math.atan2(bz - az, bx - ax);
      citationSlip(g, C, ax + (bx - ax) * t, az + (bz - az) * t,
        Math.abs(angle) > Math.PI / 2 ? angle - Math.PI : angle, word, ink);
    }
    g.restore();
    map.needsUpdate = true;
  };
}
