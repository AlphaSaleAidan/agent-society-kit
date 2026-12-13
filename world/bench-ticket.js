import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function inkType(g, word, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 0, 0, width);
  g.restore();
}

export function addBenchTicket(H, C, blue, seat, rack) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.04, edgeWidth: 0.025, pxPerUnit: 96 };
  const binding = mix(blue, C.ink, 0.48);
  const frame = makeCard([[-1.65,0],[-1.34,0],[-1.34,1.32],[1.34,1.32],[1.34,0],[1.65,0],
    [1.65,2.50],[1.46,2.70],[-1.46,2.70],[-1.65,2.50]], {
    ...stock, seed: 13300, paint(P) {
      P.fill(binding);
      P.layer(g => {
        for (const x of [-1.50,1.50]) {
          D.rect(g, x - 0.065, 0.12, 0.13, 1.58, 0.05);
          D.ell(g, x, 2.48, 0.075, 0.075);
        }
      }, C.gold);
      P.layer(g => D.rect(g, -1.43, 1.42, 2.86, 1.11, 0.09), blue);
    },
  });
  frame.name = 'Builder’s count ticket';
  frame.position.set(0, 0.042, -1.72);
  rack.userData.deck.add(frame);

  const ticket = makeCard([[-1.47,0],[1.47,0],[1.47,0.47],[1.33,0.60],[1.47,0.73],
    [1.47,1.18],[-1.47,1.18],[-1.47,0.73],[-1.33,0.60],[-1.47,0.47]], {
    ...stock, seed: 13301, folds: ['top'], paint(P) {
      P.fill(C.path);
      P.layer(g => D.rect(g, -1.29, 0.13, 1.28, 0.92, 0.08), blue);
      P.layer(g => {
        inkType(g, 'ON THE', -0.65, 0.78, 26, 111);
        inkType(g, 'BENCH', -0.65, 0.43, 34, 113);
      }, C.path);
      P.layer(g => {
        for (let i = 0; i < 5; i++) g.fillRect(0.12, 0.10 + i * 0.21, 0.035, 0.11);
      }, C.timber);
    },
  });
  ticket.position.set(0, 1.40, 0.065);
  frame.add(ticket);
  const figure = seat.pivot.children[0], followRack = figure.userData.follow;
  figure.userData.follow = p => {
    followRack(p);
    frame.rotation.x = -Math.PI / 2 + p * 1.38;
  };
  figure.userData.follow(seat.p);

  const map = ticket.material[0].map, blank = map.image;
  const copy = document.createElement('canvas');
  copy.width = blank.width;
  copy.height = blank.height;
  const g = copy.getContext('2d');
  const { x0, y1, w, h } = ticket.userData.card.box;
  map.image = copy;
  let previous;
  function show(count) {
    if (previous === count) return;
    previous = count;
    g.drawImage(blank, 0, 0);
    g.save();
    g.scale(copy.width / w, -copy.height / h);
    g.translate(-x0, -y1);
    g.fillStyle = binding;
    inkType(g, count === null ? '—' : String(count), 0.78, 0.60, 103, 107);
    g.restore();
    map.needsUpdate = true;
  }
  show(null);
  return board => {
    if (board?.source !== 'live' || !Array.isArray(board.events)) return show(null);
    const building = new Set();
    for (const event of board.events) {
      if (event?.type !== 'order.state' || !event.order || !event.to) continue;
      if (event.to === 'building') building.add(event.order);
      else building.delete(event.order);
    }
    show(building.size);
  };
}
