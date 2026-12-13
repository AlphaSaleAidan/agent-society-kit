import { draw2, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function proofLane(seats) {
  const bench = seats.find(s => s.workspace === 'builder-bench');
  const desk = seats.find(s => s.workspace === 'review-desk');
  if (!bench || !desk) return null;
  // Each counter's hinge is at its front edge, a few steps to the right of its maker.
  const start = [bench.x + 2.98, bench.z + 0.4], end = [desk.x + 3.2, desk.z + 0.46];
  if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 3) return null;
  const apron = Math.max(start[1], end[1]) + 2.45;
  const dx = end[0] - start[0];
  return pathLine([start, [start[0] + dx * 0.12, start[1] + 2.25],
    [start[0] + dx * 0.43, apron - 0.35], [end[0] - dx * 0.18, apron], end]);
}

// Overprint the finished ground sheet so a seat moved from heaven can take its lane with it.
export function proofLanePrinter(sheet, C, blue, red) {
  const map = sheet.material.map, original = map.image;
  const print = document.createElement('canvas');
  print.width = original.width;
  print.height = original.height;
  const g = print.getContext('2d');
  const { width, height } = sheet.geometry.parameters;
  return route => {
    if (route) {
      g.drawImage(original, 0, 0);
      g.save();
      g.scale(print.width / width, print.height / height);
      g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
      const pts = route.pts;
      const edge = (w, color) => {
        g.strokeStyle = color;
        g.lineWidth = w;
        g.lineJoin = 'round';
        g.beginPath();
        pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
        g.stroke();
      };
      g.globalAlpha = 0.78;
      edge(2.22, C.timber);
      g.globalAlpha = 0.94;
      edge(2.08, C.path);
      // Paired feed holes and transverse scores make the whole lane one strip of fanfold proof paper.
      let travel = 0, nextHole = 0.48, panel = 0;
      pts.slice(1).forEach(([x, z], i) => {
        const [ax, az] = pts[i], dx = x - ax, dz = z - az, length = Math.hypot(dx, dz);
        while (nextHole <= travel + length) {
          const t = (nextHole - travel) / length;
          g.save();
          g.translate(ax + dx * t, az + dz * t);
          g.rotate(Math.atan2(dz, dx));
          g.fillStyle = C.timber;
          for (const side of [-1, 1]) draw2.ell(g, 0, side * 0.81, 0.115, 0.115);
          if (panel % 4 === 0) {
            g.fillStyle = C.stone;
            g.fillRect(-0.12, -0.96, 0.10, 1.92);
            g.fillStyle = C.cloud;
            g.fillRect(-0.02, -0.96, 0.10, 1.92);
          } else if (panel % 4 === 2) {
            g.fillStyle = i < pts.length / 2 ? blue : red;
            draw2.poly(g, [[-0.42, -0.47], [-0.04, -0.47], [0.43, 0], [-0.04, 0.47],
              [-0.42, 0.47], [0.05, 0]]);
          }
          g.restore();
          nextHole += 0.82;
          panel++;
        }
        travel += length;
      });
      g.restore();
      map.image = print;
    } else {
      map.image = original;
    }
    map.needsUpdate = true;
  };
}
