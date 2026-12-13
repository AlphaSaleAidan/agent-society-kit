import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function workprintWalk(seats) {
  const edit = seats.find(s => s.workspace === 'splice-booth');
  const qc = seats.find(s => s.workspace === 'contact-viewer');
  if (!edit || !qc || Math.hypot(edit.x - qc.x, edit.z - qc.z) < 3) return null;
  const front = s => [s.x + 2.6, s.z + 0.18];
  if (Math.abs(edit.x - qc.x) < 7 && Math.abs(edit.z - qc.z) > 4) {
    // Pass outside both figures on the way round the nearer counter.
    const side = Math.min(edit.x, qc.x) - 2.4;
    const lip = s => [s.x + 0.55, s.z + 1.48];
    return pathLine([front(edit), lip(edit), [side + 0.75, edit.z + 1.85],
      [side, (edit.z + qc.z) / 2 + 1.65], [side + 0.75, qc.z + 1.55], lip(qc), front(qc)]);
  }
  const z = Math.max(edit.z, qc.z) + 2.3;
  return pathLine([front(edit), [edit.x + 2.6, z], [qc.x + 2.6, z], front(qc)]);
}

export function workprintPrinter(sheet, C, teal) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const emulsion = mix(teal, C.ink, 0.65), pale = mix(teal, C.wall, 0.65);
  let spare;
  return route => {
    if (!route) return;
    // Other lanes usually supply the working canvas. Keep the blank master clean
    // when Studio is the only pair of workspaces left.
    if (map.image === base) {
      spare ??= base.cloneNode();
      spare.getContext('2d').drawImage(base, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    const pts = route.pts;
    g.beginPath();
    pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [ink, span] of [[C.timber, 2.06], [pale, 1.94], [emulsion, 1.80]]) {
      g.strokeStyle = ink;
      g.lineWidth = span;
      g.stroke();
    }
    // Sprocket holes follow both bends at a steady pitch. Three exposure frames
    // carry the same gaze test as the contact sheet at the end of the walk.
    const length = pts.slice(1).reduce((sum, [x, z], i) =>
      sum + Math.hypot(x - pts[i][0], z - pts[i][1]), 0);
    let travel = 0, hole = 0.24, frame = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1], dx = pts[i][0] - x, dz = pts[i][1] - z;
      const step = Math.hypot(dx, dz);
      if (!step) continue;
      const at = (distance, draw) => {
        const t = (distance - travel) / step;
        g.save();
        g.translate(x + dx * t, z + dz * t);
        g.rotate(Math.atan2(dz, dx));
        draw();
        g.restore();
      };
      while (hole <= travel + step) {
        at(hole, () => {
          g.fillStyle = C.path;
          for (const side of [-1, 1]) D.rect(g, -0.12, side * 0.74 - 0.08, 0.24, 0.16, 0.04);
        });
        hole += 0.59;
      }
      const exposure = length * (0.25 + frame * 0.25);
      if (frame < 3 && exposure <= travel + step) {
        at(exposure, () => {
          g.fillStyle = frame === 1 ? C.gold : pale;
          D.rect(g, -0.76, -0.60, 1.52, 1.20, 0.08);
          g.fillStyle = teal;
          g.fillRect(-0.64, -0.48, 1.28, 0.96);
          // Keep the subject upright as the strip turns beneath the three frames.
          g.rotate(-Math.atan2(dz, dx));
          g.scale(0.85, 0.85);
          g.fillStyle = C.wall;
          D.poly(g, [[-0.57, 0], [-0.27, -0.23], [0.06, -0.29],
            [0.35, -0.19], [0.57, 0], [0.24, 0.24], [-0.12, 0.28], [-0.37, 0.17]]);
          g.fillStyle = emulsion;
          D.ell(g, frame === 1 ? 0.26 : -0.12, 0, 0.16, 0.19);
        });
        frame++;
      }
      travel += step;
    }
    g.restore();
    map.needsUpdate = true;
  };
}
