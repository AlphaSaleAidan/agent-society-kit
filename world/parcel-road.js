import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function parcelRoad(seats) {
  const shop = seats.find(seat => seat.workspace === 'parcel-shop');
  const tester = seats.find(seat => seat.workspace === 'tracking-counter');
  if (!shop || !tester) return null;
  const hatch = [shop.x + 4.75, shop.z + 0.10];
  const receiving = [tester.x + 6.12, tester.z - 0.72];
  if (Math.abs(shop.x - tester.x) < 5.6 && Math.abs(shop.z - tester.z) < 3.2) return null;

  // Leave the south-facing hatch and meet the east end of the tracking counter.
  const east = Math.max(shop.x + 6.7, receiving[0]) + 1.35;
  const apron = hatch[1] + 1.38;
  const dz = receiving[1] - apron;
  const bend = Math.sign(dz) * Math.min(1.05, Math.abs(dz) / 3);
  const elbows = Math.abs(dz) < 1.8 ? [[east, apron + dz / 2]] :
    [[east - 0.85, apron], [east, apron + bend], [east, receiving[1] - bend]];
  return pathLine([hatch, [hatch[0] + 0.60, apron], ...elbows,
    [east - 0.85, receiving[1]], receiving]);
}

export function parcelRoadPrinter(sheet, C, rust) {
  const map = sheet.material.map, original = map.image;
  const { width, height } = sheet.geometry.parameters;
  const kraft = mix(C.wall, C.timber, 0.32);
  let spare;
  return road => {
    if (!road) return;
    // The other routes usually supply a fresh working sheet. Keep the unprinted master
    // available for a heaven edit even when the parcel road is the only one left.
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
    road.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    const band = (span, color) => {
      g.lineWidth = span;
      g.strokeStyle = color;
      g.stroke();
    };
    band(1.84, C.timber);
    band(1.70, C.path);
    g.setLineDash([0.48, 0.40]);
    band(1.62, rust);
    g.setLineDash([]);
    band(1.16, kraft);

    const lengths = road.pts.slice(1).map(([x, z], i) =>
      Math.hypot(x - road.pts[i][0], z - road.pts[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    let travel = 0, next = 0.95;
    for (const [i, length] of lengths.entries()) {
      const [x, z] = road.pts[i], dx = road.pts[i + 1][0] - x, dz = road.pts[i + 1][1] - z;
      while (next <= travel + length && length > 0) {
        const t = (next - travel) / length;
        if (next < total - 0.55 && Math.abs(next - total / 2) > 1.25) {
          g.save();
          g.translate(x + dx * t, z + dz * t);
          g.rotate(Math.atan2(dz, dx));
          g.fillStyle = C.timber;
          draw2.poly(g, [[-0.28, -0.34], [-0.04, -0.34], [0.31, 0],
            [-0.04, 0.34], [-0.28, 0.34], [0.06, 0]]);
          g.restore();
        }
        next += 1.65;
      }
      if (travel < total / 2 && total / 2 <= travel + length) {
        const t = (total / 2 - travel) / length;
        g.save();
        g.translate(x + dx * t, z + dz * t);
        g.rotate(-0.12);
        g.fillStyle = C.timber;
        draw2.ell(g, 0.05, 0.08, 0.94, 0.85);
        g.fillStyle = C.path;
        draw2.ell(g, 0, 0, 0.94, 0.85);
        g.strokeStyle = rust;
        g.lineWidth = 0.09;
        g.beginPath();
        g.ellipse(0, 0, 0.80, 0.71, 0, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = C.ink;
        g.textAlign = 'center';
        g.scale(0.01, 0.01);
        g.font = 'bold 96px Georgia, serif';
        g.fillText('42', 0, 32);
        g.restore();
      }
      travel += length;
    }
    g.restore();
    map.needsUpdate = true;
  };
}
