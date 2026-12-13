import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function sampleParcelRoad(seats) {
  const lab = seats.find(s => s.workspace === 'tool-lab-pocket');
  const gate = seats.find(s => s.workspace === 'publish-seal');
  if (!lab || !gate) return null;

  const start = [lab.x + 3.5, lab.z + 1.9];
  const end = [gate.x + 3.5, gate.z + 0.72];
  const dx = end[0] - start[0], dz = end[1] - start[1];
  if (Math.hypot(dx, dz) < 3.8) return null;
  if (Math.abs(dx) < 4) {
    const edge = Math.max(start[0], end[0]) + 3.8;
    return pathLine([start, [edge, start[1] + 1.1], [edge, end[1] + 1.1], end]);
  }
  const apron = Math.max(start[1], end[1]) + 1.35;
  return pathLine([start, [start[0] + dx * 0.21, apron - 0.15],
    [start[0] + dx * 0.67, apron], [end[0] - dx * 0.07, end[1] + 1.35], end]);
}

function wrapper(g, C, blue, binding) {
  const cut = [[-1.40,-0.72],[1.08,-0.72],[1.40,-0.40],[1.40,0.74],[-1.40,0.74]];
  g.fillStyle = C.timber;
  D.poly(g, cut);
  g.translate(-0.06, -0.10);
  g.fillStyle = C.wall;
  D.poly(g, cut);
  g.fillStyle = C.stone;
  D.poly(g, [[-1.40,-0.72],[-0.64,0.01],[-1.40,0.74]]);
  D.poly(g, [[1.08,-0.72],[1.40,-0.40],[1.06,-0.40]]);
  g.fillStyle = blue;
  g.fillRect(-0.89, -0.72, 0.30, 1.46);
  g.fillStyle = binding;
  D.rect(g, -0.38, -0.53, 1.52, 0.84, 0.08);
  g.fillStyle = C.path;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.save();
  g.scale(0.01, 0.01);
  g.font = 'bold 61px Georgia, serif';
  g.fillText('CSV', 38, -7);
  g.restore();
  g.fillStyle = C.gold;
  for (const x of [0.31, 0.81]) D.ell(g, x, 0.49, 0.14, 0.14);
}

export function sampleParcelPrinter(sheet, C, blue) {
  const map = sheet.material.map, master = map.image;
  const { width, height } = sheet.geometry.parameters;
  const binding = mix(blue, C.ink, 0.62);
  let spare;
  return route => {
    if (!route) return;
    if (map.image === master) {
      spare ??= master.cloneNode();
      spare.getContext('2d').drawImage(master, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.lineJoin = g.lineCap = 'round';
    g.beginPath();
    route.pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    for (const [span, ink] of [[1.32,binding],[1.18,C.wall],[0.90,blue]]) {
      g.lineWidth = span;
      g.strokeStyle = ink;
      g.stroke();
    }
    for (const fraction of [0.20, 0.82]) {
      const i = Math.round((route.pts.length - 1) * fraction);
      const [x,z] = route.pts[i], [px,pz] = route.pts[i-1];
      g.save();
      g.translate(x,z);
      g.rotate(Math.atan2(z-pz, x-px));
      g.fillStyle = C.path;
      D.poly(g, [[-0.33,-0.33],[-0.06,-0.33],[0.33,0],[-0.06,0.33],[-0.33,0.33],[0.04,0]]);
      g.restore();
    }
    g.translate(...route.pts[Math.floor(route.pts.length / 2)]);
    g.rotate(-0.09);
    wrapper(g, C, blue, binding);
    g.restore();
    map.needsUpdate = true;
  };
}
