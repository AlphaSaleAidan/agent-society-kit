import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function queueWalk(seats) {
  const gate = seats.find(s => s.workspace === 'usage-gate');
  const room = seats.find(s => s.workspace === 'reset-room');
  if (!gate || !room) return null;
  // The gatehouse turns slightly. Start under its left arm, clear of the running-job window.
  const start = [gate.x + 2.32, gate.z + 0.28];
  const end = [room.x + 3.60, room.z + 0.08];
  const dx = end[0] - start[0];
  if (Math.hypot(dx, end[1] - start[1]) < 4) return null;
  const apron = Math.max(start[1], end[1]) + 2.85;
  return pathLine([start, [start[0], start[1] + 1.3],
    [start[0] + dx * 0.23, apron], [start[0] + dx * 0.76, apron + 0.22],
    [end[0], end[1] + 1.4], end]);
}

function ticket(g, x, z, angle, middle, C, green) {
  g.save();
  g.translate(x, z);
  g.rotate(angle);
  const edge = [[-0.98,-0.72],[-0.72,-0.72],[-0.59,-0.53],[-0.46,-0.72],[0.98,-0.72],
    [1.08,-0.60],[1.08,0.60],[0.98,0.72],[-0.46,0.72],[-0.59,0.53],[-0.72,0.72],[-0.98,0.72]];
  g.fillStyle = C.timber;
  D.poly(g, edge);
  g.translate(-0.04, -0.075);
  g.fillStyle = C.path;
  D.poly(g, edge);
  g.fillStyle = C.gold;
  g.fillRect(-0.91,-0.57,0.19,1.14);
  g.fillStyle = green;
  for (const y of [-0.44,-0.08,0.28]) g.fillRect(-0.63,y,0.09,0.17);
  if (middle) {
    D.poly(g, [[-0.26,-0.5],[0.72,-0.5],[0.37,0],[0.72,0.50],[-0.26,0.50],[0.07,0]]);
    g.fillStyle = C.gold;
    D.poly(g, [[0.23,-0.01],[0.53,0.36],[-0.07,0.36]]);
    D.poly(g, [[-0.02,-0.31],[0.49,-0.31],[0.23,-0.08]]);
  } else {
    D.poly(g, [[-0.27,-0.20],[0.20,-0.20],[0.20,-0.46],[0.78,0],[0.20,0.46],[0.20,0.20],[-0.27,0.20]]);
  }
  g.restore();
}

export function queueWalkPrinter(sheet, C, color) {
  const map = sheet.material.map, master = map.image;
  let copy;
  return route => {
    if (!route) return;
    if (map.image === master) {
      copy ??= master.cloneNode();
      copy.getContext('2d').drawImage(master, 0, 0);
      map.image = copy;
    }
    printStrip(map.image, sheet, route, C, color);
    map.needsUpdate = true;
  };
}

function printStrip(canvas, sheet, route, C, color) {
  const g = canvas.getContext('2d'), { width, height } = sheet.geometry.parameters;
  const green = mix(color, C.ink, 0.42);
  g.save();
  g.scale(canvas.width / width, canvas.height / height);
  g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
  g.beginPath();
  route.pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
  g.lineJoin = g.lineCap = 'round';
  for (const [ink, span] of [[C.timber,1.37],[C.wall,1.26],[green,1.03]]) {
    g.strokeStyle = ink;
    g.lineWidth = span;
    g.stroke();
  }
  for (const fraction of [0.22, 0.50, 0.78]) {
    const i = Math.round((route.pts.length - 1) * fraction);
    const [x,z] = route.pts[i], [nextX,nextZ] = route.pts[i+1];
    ticket(g, x, z, fraction === 0.50 ? 0 : Math.atan2(nextZ-z, nextX-x), fraction === 0.50, C, green);
  }
  g.restore();
}
