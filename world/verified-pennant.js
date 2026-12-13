import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function letter(g, word, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 0, 0, width);
  g.restore();
}

export function addVerifiedPennant(H, C, guild, seat, landing) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.026, pxPerUnit: 92 };
  const binding = mix(guild, C.ink, 0.7);
  const mast = makeCard([[-0.13,0],[0.13,0],[0.13,2.37],[0.22,2.52],[0,2.80],
    [-0.22,2.52],[-0.13,2.37]], {
    ...stock, seed: 13400, paint(P) {
      P.fill(binding);
      P.layer(g => g.fillRect(-0.07,0.14,0.11,2.24), C.timber);
      P.layer(g => D.poly(g,[[-0.16,2.52],[0,2.72],[0.16,2.52],[0,2.40]]), C.gold);
      P.layer(g => {
        for (const y of [0.08,0.36,2.28]) g.fillRect(-0.13,y,0.26,0.10);
      }, C.plaza);
    },
  });
  mast.name = 'Verified order pennant';
  mast.position.set(-1.72,1.82,0.08);
  landing.add(mast);

  const ribbon = makeCard([[0,0],[2.82,-0.06],[3.78,-0.20],[3.26,0.65],
    [3.85,1.39],[2.72,1.55],[0,1.52]], {
    ...stock, seed: 13401, folds: ['left'], paint(P) {
      P.fill(guild);
      P.layer(g => D.poly(g,[[0.09,0.18],[2.80,0.13],[3.38,0.06],[3.03,0.66],
        [3.47,1.24],[2.70,1.37],[0.09,1.34]]), binding);
      P.layer(g => D.ell(g,0.77,0.77,0.57,0.57), C.gold);
      P.layer(g => D.ell(g,0.77,0.77,0.45,0.45), C.path);
      P.layer(g => {
        letter(g,'Verified',2.19,0.95,49,158);
        letter(g,'Tap to read',2.19,0.48,26,147);
      }, C.path);
      P.layer(g => {
        for (const y of [0.18,1.20]) D.rect(g,-0.02,y,0.24,0.13,0.045);
      }, C.gold);
    },
  });
  ribbon.position.set(0,0.77,0.055);
  ribbon.rotation.y = -0.09;
  mast.add(ribbon);

  const map = ribbon.material[0].map, stockPrint = map.image;
  const face = document.createElement('canvas');
  face.width = stockPrint.width;
  face.height = stockPrint.height;
  const g = face.getContext('2d');
  const { x0, y1, w, h } = ribbon.userData.card.box;
  map.image = face;
  let orders = null, lastRead = null, printed;
  function stamp() {
    const count = orders === null ? '–' : String(orders.length);
    if (printed === count) return;
    printed = count;
    g.drawImage(stockPrint, 0, 0);
    g.save();
    g.scale(face.width / w, -face.height / h);
    g.translate(-x0, -y1);
    g.fillStyle = binding;
    letter(g, count, 0.77, 0.77, 69, 79);
    g.restore();
    map.needsUpdate = true;
  }
  stamp();
  return {
    mast,
    update(board) {
      orders = null;
      if (board?.source === 'live' && Array.isArray(board.events)) {
        const verified = new Set();
        for (const e of board.events) {
          if (e?.type !== 'order.state' || typeof e.order !== 'string' || !e.order || !e.to) continue;
          if (e.to === 'verified') verified.add(e.order);
          else verified.delete(e.order);
        }
        orders = [...verified];
      }
      if (!orders?.includes(lastRead)) lastRead = null;
      stamp();
    },
    read() {
      if (orders === null) return 'The pennant is waiting for the live board.';
      if (!orders.length) return 'No orders are marked verified on the recent board.';
      const i = (orders.indexOf(lastRead) + 1) % orders.length;
      lastRead = orders[i];
      return 'Verified ' + (i + 1) + ' of ' + orders.length + ' · ' + lastRead;
    },
  };
}
