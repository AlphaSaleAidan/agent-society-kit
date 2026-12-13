import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function shuttlePath(seats) {
  const loom = seats.find(s => s.workspace === 'darning-loom');
  const cutter = seats.find(s => s.workspace === 'key-bench');
  if (!loom || !cutter) return null;
  const a = [loom.x + 3.68, loom.z + 0.15], b = [cutter.x + 3.25, cutter.z + 0.15];
  const dx = b[0] - a[0], dz = b[1] - a[1];
  if (Math.abs(dx) < 5.8 && Math.abs(dz) < 4.2) return null;
  // Leave a clear apron for the judging counters and their shorter verdict ribbon.
  const hem = Math.max(a[1], b[1]) + 6.0;
  const east = Math.max(a[0], b[0]) + 4.8;
  const bends = Math.abs(dx) < 5.8
    ? [[east, a[1] + 2], [east, b[1] + 2]]
    : [[a[0] + dx * 0.18, hem - 0.4], [a[0] + dx * 0.52, hem + 0.25], [b[0] - dx * 0.18, hem - 0.4]];
  return pathLine([a, [a[0], a[1] + 1.5], ...bends, [b[0], b[1] + 1.5], b]);
}

function swatch(g, C, red, ink) {
  const cut = [[-0.87,-1],[0.86,-1],[0.86,0.99],[0.52,0.83],[0.25,1],[0,0.83],
    [-0.26,1],[-0.54,0.83],[-0.87,1]];
  g.fillStyle = C.timber;
  D.poly(g, cut.map(([x,y]) => [x + 0.07, y + 0.1]));
  g.fillStyle = ink;
  D.poly(g, cut);
  g.fillStyle = red;
  for (const x of [-0.59,-0.22,0.16,0.53]) g.fillRect(x, -0.92, 0.13, 1.72);
  // The Build strip on the Analyst's loom holds only its second stitch up from the foot.
  for (let row = 0; row < 4; row++) {
    const y = 0.61 - row * 0.39;
    g.fillStyle = row % 2 ? C.path : C.gold;
    if (row === 1) D.poly(g, [[-0.72,y],[0.71,y-0.11],[0.71,y+0.10],[-0.72,y+0.21]]);
    else {
      D.poly(g, [[-0.72,y],[-0.37,y-0.03],[-0.16,y-0.20],[-0.35,y+0.16],[-0.72,y+0.21]]);
      D.poly(g, [[0.18,y+0.15],[0.35,y-0.08],[0.71,y-0.11],[0.71,y+0.10]]);
    }
  }
}

function shuttle(g, C, red, ink) {
  const hull = [[-1.55,0],[-0.95,-0.47],[-0.57,-0.60],[0.72,-0.55],[1.55,0],
    [0.81,0.42],[0.47,0.59],[-0.79,0.53]];
  g.fillStyle = C.timber;
  D.poly(g, hull.map(([x,y]) => [x+0.05,y+0.11]));
  g.fillStyle = C.gold;
  D.poly(g, hull);
  g.fillStyle = ink;
  D.poly(g, [[-1.22,0],[-0.66,-0.36],[0.69,-0.33],[1.24,0],[0.65,0.32],[-0.63,0.34]]);
  g.fillStyle = C.path;
  D.rect(g, -0.69,-0.19,1.38,0.38,0.16);
  g.fillStyle = red;
  for (const x of [-0.45,-0.10,0.25]) D.poly(g, [[x,-0.24],[x+0.20,-0.24],[x+0.09,0.24],[x-0.11,0.24]]);
}

function key(g, C, red, ink) {
  const cut = [[-1.13,-0.28],[-0.88,-0.59],[-0.37,-0.59],[-0.14,-0.28],[-0.14,-0.16],
    [1.14,-0.16],[1.14,0.52],[0.87,0.52],[0.87,0.16],[0.55,0.16],[0.55,0.49],
    [0.29,0.49],[0.29,0.16],[-0.14,0.16],[-0.37,0.54],[-0.89,0.55],[-1.13,0.29]];
  g.fillStyle = ink;
  D.poly(g, cut.map(([x,y]) => [x+0.08,y+0.09]));
  g.fillStyle = C.gold;
  D.poly(g, cut);
  g.fillStyle = red;
  D.ell(g, -0.65, -0.01, 0.24, 0.28);
  g.fillStyle = C.path;
  g.fillRect(-0.13,-0.12,1.14,0.09);
}

export function shuttlePathPrinter(sheet, C, red) {
  const map = sheet.material.map, master = map.image;
  const { width, height } = sheet.geometry.parameters;
  const ink = mix(red, C.ink, 0.62);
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
    pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const [width, color] of [[1.62,ink],[1.49,C.plaza],[1.24,red]]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
    g.setLineDash([0.64, 0.43]);
    g.strokeStyle = C.wall;
    g.lineWidth = 0.18;
    g.stroke();
    for (const [t, stamp] of [[0.22, swatch], [0.50, shuttle], [0.79, key]]) {
      const i = Math.round(t * (pts.length - 1)), [x,z] = pts[i];
      const [nx,nz] = pts[i+1];
      g.save();
      g.translate(x,z);
      g.rotate(stamp === swatch ? -0.13 : Math.atan2(nz-z,nx-x));
      stamp(g, C, red, ink);
      g.restore();
    }
    g.restore();
    map.needsUpdate = true;
  };
}
