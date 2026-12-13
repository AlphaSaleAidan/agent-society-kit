import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function plateRoad(seats) {
  const plates = seats.find(s => s.workspace === 'depth-theatre');
  const crank = seats.find(s => s.workspace === 'crank-theatre');
  if (!plates || !crank) return null;

  const start = [plates.x + 4.1, plates.z + 0.18];
  const end = [crank.x + 3.35, crank.z + 0.18];
  const dz = end[1] - start[1];
  if (Math.hypot(end[0] - start[0], dz) < 4) return null;
  if (Math.abs(dz) < 8) {
    const apron = Math.max(start[1], end[1]) + 2.6;
    return pathLine([start, [start[0], apron], [end[0], apron], end]);
  }

  // Leave both counters across their aprons. The long run clears the other Studio walks to the west.
  const outside = Math.min(plates.x, crank.x) - 5.8;
  const bend = Math.sign(dz) * 2.5;
  return pathLine([start, [start[0] - 0.7, start[1] + 1.8], [outside + 1.5, start[1] + 2],
    [outside, start[1] + 2 + bend], [outside, (start[1] + end[1]) / 2],
    [outside, end[1] + 2 - bend], [outside + 1.5, end[1] + 2], [end[0] - 0.7, end[1] + 1.8], end]);
}

function exposure(g, x, depth, C, teal) {
  g.save();
  g.translate(x, 0);
  g.fillStyle = depth ? C.wall : mix(teal, C.wall, 0.55);
  g.fillRect(-0.73, -0.58, 1.46, 1.16);
  if (!depth) {
    g.fillStyle = C.gold;
    D.ell(g, 0.42, -0.34, 0.15, 0.15);
  }
  g.fillStyle = depth ? C.stone : C.wall;
  D.poly(g, [[-0.51,0.33],[-0.51,-0.17],[-0.64,-0.17],[-0.26,-0.51],[0.12,-0.17],
    [-0.01,-0.17],[-0.01,0.33]]);
  if (!depth) {
    g.fillStyle = teal;
    D.ell(g, -0.26, -0.09, 0.12, 0.12);
  }
  g.fillStyle = depth ? C.ink : C.timber;
  D.poly(g, [[-0.73,0.07],[0.73,0.07],[0.73,0.58],[0.37,0.58],[0.32,0.41],
    [0.18,0.29],[-0.05,0.29],[-0.19,0.41],[-0.24,0.58],[-0.73,0.58]]);
  g.restore();
}

function printPair(g, point, C, teal, binding) {
  g.save();
  g.translate(...point);
  g.rotate(-0.07);
  g.fillStyle = C.timber;
  D.rect(g, -1.69, -0.79, 3.52, 1.82, 0.12);
  g.translate(-0.07, -0.11);
  g.fillStyle = binding;
  D.rect(g, -1.69, -0.79, 3.52, 1.82, 0.12);
  exposure(g, -0.76, false, C, teal);
  exposure(g, 0.88, true, C, teal);
  g.fillStyle = C.gold;
  for (const x of [-1.40, -0.25, 0.23, 1.38]) D.rect(g, x, 0.71, 0.18, 0.14, 0.04);
  g.restore();
}

export function plateRoadPrinter(sheet, C, teal) {
  const map = sheet.material.map, original = map.image;
  const { width, height } = sheet.geometry.parameters;
  const binding = mix(teal, C.ink, 0.64);
  let copy;
  return route => {
    if (!route) return;
    // The first lane restores the ground. Keep its master clean even when this is the only lane.
    if (map.image === original) {
      copy ??= original.cloneNode();
      copy.getContext('2d').drawImage(original, 0, 0);
      map.image = copy;
    }
    const canvas = map.image, g = canvas.getContext('2d');
    g.save();
    g.scale(canvas.width / width, canvas.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.globalAlpha = 0.94;
    g.beginPath();
    route.pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const [span, ink] of [[2.05,C.timber],[1.89,C.path],[1.62,teal]]) {
      g.lineWidth = span;
      g.strokeStyle = ink;
      g.stroke();
    }
    g.setLineDash([0.50, 0.45]);
    g.lineWidth = 0.14;
    g.strokeStyle = C.plaza;
    g.stroke();
    const points = route.pts;
    g.globalAlpha = 1;
    for (const t of [0.35, 0.91]) {
      const i = Math.round(t * (points.length - 1));
      const [x, z] = points[i], [px, pz] = points[i - 1];
      g.save();
      g.translate(x, z);
      g.rotate(Math.atan2(z - pz, x - px));
      g.fillStyle = C.gold;
      D.poly(g, [[-0.34,-0.54],[-0.02,-0.54],[0.45,0],[-0.02,0.54],[-0.34,0.54],[0.12,0]]);
      g.restore();
    }
    const stops = points.length > 54 ? [0.22, 0.50, 0.78] : [0.50];
    for (const t of stops) printPair(g, points[Math.round(t * (points.length - 1))], C, teal, binding);
    g.restore();
    map.needsUpdate = true;
  };
}
