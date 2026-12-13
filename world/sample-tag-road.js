import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function sampleTagRoad(seats) {
  const scout = seats.find(s => s.workspace === 'scout-observatory');
  const lab = seats.find(s => s.workspace === 'tool-lab-pocket');
  if (!scout || !lab) return null;
  const start = [scout.x + 3.6, scout.z - 0.10];
  const end = [lab.x + 3.5, lab.z + 0.80];
  if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 3) return null;
  // Slip around the observatory's east bay, then approach the open face of the pocket.
  const east = scout.x + 7.65;
  const apron = end[1] + 0.95;
  return pathLine([start, [start[0] + 1.6, start[1] + 0.65], [east, start[1]],
    [east + 0.45, (start[1] + apron) / 2], [east, apron],
    [(east + end[0]) / 2, apron - 0.30], [end[0] + 1.0, apron], end]);
}

// Each clipped tag shares the brass eyelet. The stamp changes from find to sample to filing pocket.
function tag(g, stamp, C, blue, ink) {
  const cut = [[-1.0,-0.28],[-0.65,-0.64],[0.98,-0.64],[0.98,0.64],[-0.65,0.64],[-1.0,0.28]];
  g.fillStyle = C.timber;
  D.poly(g, cut);
  g.translate(-0.035, -0.07);
  g.fillStyle = C.path;
  D.poly(g, cut);
  g.fillStyle = C.gold;
  D.ell(g, -0.68, 0, 0.18, 0.18);
  g.fillStyle = ink;
  D.ell(g, -0.68, 0, 0.09, 0.09);
  g.fillStyle = blue;
  D.rect(g, -0.32, -0.48, 1.12, 0.96, 0.08);
  g.fillStyle = C.path;
  if (stamp === 0) {
    g.fillRect(0.13, -0.33, 0.22, 0.66);
    g.fillRect(-0.10, -0.10, 0.68, 0.20);
  } else if (stamp === 1) {
    for (const x of [-0.12, 0.31]) {
      for (const y of [-0.31, 0.06]) g.fillRect(x, y, 0.29, 0.24);
    }
  } else {
    D.poly(g, [[-0.17,-0.19],[0.24,-0.01],[0.65,-0.19],[0.65,0.31],[-0.17,0.31]]);
    g.fillStyle = C.gold;
    g.fillRect(0.01, -0.33, 0.46, 0.13);
  }
}

export function sampleTagRoadPrinter(sheet, C, blue) {
  const map = sheet.material.map, base = map.image;
  let spare;
  const { width, height } = sheet.geometry.parameters;
  const ink = mix(blue, C.ink, 0.62);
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
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    route.pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    for (const [span, color] of [[1.24,C.timber],[1.13,C.wall],[0.86,blue],[0.20,C.gold]]) {
      g.strokeStyle = color;
      g.lineWidth = span;
      g.stroke();
    }
    for (const [index, fraction] of [0.18, 0.51, 0.73].entries()) {
      const [x,z] = route.pts[Math.round((route.pts.length - 1) * fraction)];
      g.save();
      g.translate(x,z);
      g.rotate(index === 1 ? 0.18 : -0.12);
      tag(g, index, C, blue, ink);
      g.restore();
    }
    g.restore();
    map.needsUpdate = true;
  };
}
