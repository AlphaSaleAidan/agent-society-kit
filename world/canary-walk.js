import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function canaryWalk(seats) {
  const board = seats.find(s => s.workspace === 'storyboard-counter');
  const camera = seats.find(s => s.workspace === 'framing-camera');
  if (!board || !camera) return null;
  const start = [board.x + 3.1, board.z + 0.15];
  const end = [camera.x + 2.9, camera.z - 0.15];
  const dx = end[0] - start[0], dz = end[1] - start[1];
  if (Math.abs(dx) < 6 && Math.abs(dz) < 3.6) return null;

  // The loft is on the left storyboard panel. Both front aprons clear the seat figures.
  const front = ([x, z]) => [x, z + 1.55];
  if (Math.abs(dx) < 8) {
    const side = Math.min(board.x, camera.x) - 2.7;
    return pathLine([start, front(start), [side + 0.75, start[1] + 1.85],
      [side, start[1] + dz * 0.5 + 1.75], [side + 0.75, end[1] + 1.85], front(end), end]);
  }
  const south = Math.max(start[1], end[1]) + 2.4;
  return pathLine([start, front(start), [start[0] + dx * 0.22, south],
    [end[0] - dx * 0.22, south], front(end), end]);
}

function canaryFrame(g, C, teal, dark, zoom) {
  g.fillStyle = C.timber;
  g.fillRect(-1.09, -0.77, 2.30, 1.71);
  g.fillStyle = C.path;
  g.fillRect(-1.15, -0.85, 2.30, 1.71);
  g.save();
  g.beginPath();
  g.rect(-1, -0.70, 2, 1.40);
  g.clip();
  g.fillStyle = teal;
  g.fillRect(-1, -0.70, 2, 1.40);
  g.scale(zoom, zoom);
  g.fillStyle = C.wall;
  D.poly(g, [[-0.75,0.72],[-0.75,-0.18],[0,-0.61],[0.75,-0.18],[0.75,0.72]]);
  g.fillStyle = dark;
  D.poly(g, [[-0.93,-0.16],[0,-0.71],[0.93,-0.16],[0.86,-0.04],[0,-0.53],[-0.86,-0.04]]);
  D.ell(g, 0, 0.07, 0.47, 0.47);
  g.fillStyle = C.gold;
  D.poly(g, [[-0.38,-0.02],[-0.18,0.07],[-0.03,0.02],[0.14,-0.17],
    [0.27,-0.13],[0.39,-0.04],[0.25,-0.01],[0.20,0.12],[0.03,0.23],[-0.19,0.21]]);
  g.fillStyle = C.path;
  D.poly(g, [[-0.22,0.07],[0.10,0.04],[0,0.14],[-0.12,0.16]]);
  g.fillStyle = C.ink;
  D.ell(g, 0.21, -0.09, 0.035, 0.035);
  g.restore();
}

export function canaryWalkPrinter(sheet, C, teal) {
  const map = sheet.material.map, original = map.image;
  const { width, height } = sheet.geometry.parameters;
  const dark = mix(teal, C.ink, 0.62);
  let spare;
  return route => {
    if (!route) return;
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
    const pts = route.pts;
    pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [span, ink] of [[1.68, C.timber], [1.55, C.path], [1.36, teal]]) {
      g.strokeStyle = ink;
      g.lineWidth = span;
      g.stroke();
    }
    g.setLineDash([0.36, 0.25]);
    g.lineWidth = 0.16;
    g.strokeStyle = C.gold;
    g.stroke();

    const lengths = pts.slice(1).map(([x, z], i) => Math.hypot(x - pts[i][0], z - pts[i][1]));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let i = 0, passed = 0;
    for (const [index, zoom] of [0.94, 1.72, 2.5].entries()) {
      const at = total * (0.20 + index * 0.30);
      while (i < lengths.length - 1 && passed + lengths[i] < at) passed += lengths[i++];
      const t = (at - passed) / lengths[i];
      g.save();
      const [x, z] = pts[i], [nx, nz] = pts[i + 1];
      g.translate(x + t * (nx - x), z + t * (nz - z));
      g.rotate([-0.09, 0.07, -0.04][index]);
      canaryFrame(g, C, teal, dark, zoom);
      g.restore();
    }
    g.restore();
    map.needsUpdate = true;
  };
}
