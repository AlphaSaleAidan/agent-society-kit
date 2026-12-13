import { draw2, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function lessonWalk(seats) {
  const loft = seats.find(s => s.workspace === 'canary-loft');
  const well = seats.find(s => s.workspace === 'scribe-inkwell');
  if (!loft || !well) return null;
  const from = [loft.x + 2.95, loft.z], to = [well.x + 3.05, well.z];
  const dx = to[0] - from[0], dz = to[1] - from[1];
  if (Math.abs(dx) < 4.6 && Math.abs(dz) < 4.1) return null;
  // Both doorways face south. When one stands behind the other, pass its east wall.
  const lip = ([x, z]) => [x, z + 1.65];
  if (Math.abs(dx) < 5.8 && Math.abs(dz) >= 4.1) {
    const east = Math.max(from[0], to[0]) + 3.9;
    return pathLine([from, lip(from), [east, from[1] + 2.1],
      [east, to[1] + 2.1], lip(to), to]);
  }
  const apron = Math.max(from[1], to[1]) + 2.5;
  return pathLine([from, lip(from), [from[0] + dx * 0.28, apron],
    [to[0] - dx * 0.28, apron], lip(to), to]);
}

// Three block prints on the same strip of binding paper, read from loft to inkwell.
function stamp(g, C, blue, index) {
  const tag = [[-0.99, -0.70], [0.54, -0.70], [1.04, 0], [0.54, 0.70], [-0.99, 0.70]];
  g.fillStyle = C.timber;
  draw2.poly(g, tag.map(([x, y]) => [x + 0.07, y + 0.09]));
  g.fillStyle = C.wall;
  draw2.poly(g, tag);
  if (index === 0) {
    g.fillStyle = C.gold;
    draw2.poly(g, [[-0.72, 0.43], [-0.58, -0.12], [-0.33, -0.44], [-0.34, -0.20],
      [-0.01, -0.49], [0.61, -0.48], [0.42, -0.05], [0.18, 0.16], [0.19, -0.02],
      [-0.16, 0.25], [-0.52, 0.26]]);
    g.fillStyle = C.timber;
    draw2.poly(g, [[-0.81, 0.48], [-0.71, 0.53], [0.41, -0.37]]);
  } else if (index === 1) {
    g.fillStyle = blue;
    draw2.poly(g, [[-0.66, -0.47], [0.33, -0.47], [0.57, -0.23], [0.57, 0.49], [-0.66, 0.49]]);
    g.fillStyle = C.path;
    g.fillRect(-0.48, -0.16, 0.82, 0.14);
    g.fillRect(-0.48, 0.16, 0.52, 0.14);
    g.fillStyle = C.gold;
    draw2.poly(g, [[0.33, -0.47], [0.57, -0.23], [0.33, -0.23]]);
  } else {
    g.fillStyle = blue;
    draw2.poly(g, [[-0.76, 0], [-0.32, -0.49], [0.46, -0.36], [0.70, 0],
      [0.46, 0.36], [-0.32, 0.49]]);
    g.fillStyle = C.gold;
    g.fillRect(0.34, -0.36, 0.16, 0.72);
    g.fillStyle = C.wall;
    g.fillRect(-0.76, -0.055, 0.66, 0.11);
    draw2.ell(g, -0.08, 0, 0.13, 0.13);
  }
}

export function lessonWalkPrinter(sheet, C, blue) {
  const map = sheet.material.map, master = map.image;
  const { width, height } = sheet.geometry.parameters;
  let spare;
  return route => {
    if (!route) return;
    // Earlier printers restore the ground. Preserve their clean master if this is the only lane.
    if (map.image === master) {
      spare ??= master.cloneNode();
      spare.getContext('2d').drawImage(master, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.beginPath();
    route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [span, ink] of [[1.98, C.timber], [1.84, C.wall], [1.56, blue]]) {
      g.lineWidth = span;
      g.strokeStyle = ink;
      g.stroke();
    }
    g.strokeStyle = C.gold;
    g.lineWidth = 0.17;
    g.setLineDash([0.54, 0.32]);
    g.stroke();
    const pts = route.pts;
    const lengths = pts.slice(1).map(([x, z], i) => Math.hypot(x - pts[i][0], z - pts[i][1]));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let segment = 0, travelled = 0;
    for (const [index, fraction] of [0.20, 0.5, 0.80].entries()) {
      const at = fraction * total;
      while (segment < lengths.length - 1 && travelled + lengths[segment] < at) travelled += lengths[segment++];
      const [x, z] = pts[segment], dx = pts[segment + 1][0] - x, dz = pts[segment + 1][1] - z;
      const t = (at - travelled) / lengths[segment];
      g.save();
      g.translate(x + t * dx, z + t * dz);
      g.rotate(Math.atan2(dz, dx));
      stamp(g, C, blue, index);
      g.restore();
    }
    g.restore();
    map.needsUpdate = true;
  };
}
