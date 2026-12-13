import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, word, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(.01, -.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0);
    g.restore();
  }, ink);
}

function bean(g) {
  g.beginPath();
  g.moveTo(-.36, .96);
  g.bezierCurveTo(-.50, 1.24, -.28, 1.55, .05, 1.55);
  g.bezierCurveTo(.43, 1.55, .49, 1.17, .25, 1.13);
  g.bezierCurveTo(.09, 1.11, .06, 1.23, -.02, 1.13);
  g.bezierCurveTo(-.09, .96, -.23, .77, -.36, .96);
  g.fill();
}

export function addSeedPacketTray(H, C, blue, seat, loom) {
  const bench = seat.pivot.getObjectByName('Automation Guild order loom');
  const punch = bench.getObjectByName('Hinged seed order punch card');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: .04, edgeWidth: .026, pxPerUnit: 96 };
  const binding = mix(blue, C.ink, .56);
  const tray = platform({ ...stock, print: stock, w: 4.50, d: 2.58, h: .90, seed: 18200,
    facePts: [[-2.25,0],[-1.92,0],[-1.78,.16],[1.78,.16],[1.92,0],[2.25,0],[2.25,.90],[-2.25,.90]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-1.72,.27,3.44,.49,.12), C.path);
        lettering(P,'Seed packets',.51,40,C.ink);
        P.layer(g => { for (const x of [-2,2]) D.ell(g,x,.51,.11,.11); }, C.gold);
      },
      deck(P) {
        P.fill(blue);
        P.layer(g => { for (const x of [-1.42,0,1.42]) D.rect(g,x-.65,.14,1.30,2.24,.12); }, binding);
        P.layer(g => g.fillRect(-2.21,2.41,4.42,.12), C.gold);
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-1.98,-.76,3.96,.15), C.wall);
      },
    },
  });
  tray.name = 'Seed packet delivery tray';
  tray.position.set(bench.position.x + 4.68, 0, bench.position.z);
  seat.pivot.add(tray);

  const packets = ['Bean', 'Bean', 'Pea'].map((name, i) => {
    const peas = name === 'Pea';
    const colour = peas ? C.greenB : blue;
    const packet = makeCard([[-.60,0],[.60,0],[.60,1.83],[.48,2.02],[-.48,2.02],[-.60,1.83]], {
      ...stock, seed: 18210 + i, folds: ['bottom'],
      paint(P) {
        P.fill(colour);
        P.layer(g => D.rect(g,-.51,.18,1.02,1.53,.16), C.path);
        P.layer(g => D.poly(g,[[-.55,1.83],[.55,1.83],[.44,2],[-.44,2]]), C.gold);
        if (peas) {
          P.layer(g => D.poly(g,[[-.46,.90],[-.38,1.20],[-.06,1.40],[.45,1.57],[.36,1.25],[.10,1.01],[-.22,.92]]), colour);
          P.layer(g => { for (const [x,y] of [[-.24,1.09],[0,1.23],[.23,1.35]]) D.ell(g,x,y,.093,.093); }, C.gold);
        } else {
          P.layer(bean, C.timber);
          P.layer(g => D.ell(g,-.14,1.28,.075,.13,-.65), C.gold);
        }
        lettering(P,name,.51,36,binding);
      },
      back(P) {
        P.fill(C.wall);
        P.layer(g => D.poly(g,[[-.59,1.82],[.59,1.82],[0,1.25]]), C.stone);
        P.layer(g => g.fillRect(-.09,.13,.18,1.25), C.path);
        P.layer(g => D.ell(g,0,1.29,.14,.14), colour);
      },
    });
    packet.name = name + ' seed packet ' + (i+1);
    packet.position.set((i-1)*1.42,.05,-2.28);
    tray.userData.deck.add(packet);
    return packet;
  });

  // The punch drives all three creases, even when the visitor reverses it mid-turn.
  let lastAngle;
  function pose() {
    const angle = punch.rotation.x;
    if (angle === lastAngle) return;
    lastAngle = angle;
    packets.forEach((packet, i) => {
      const lifted = H.THREE.MathUtils.smoothstep(angle / (Math.PI/2), .12 + i*.16, .60 + i*.16);
      packet.rotation.x = Math.PI/2 - 1.63 * lifted;
    });
    H.renderer.shadowMap.needsUpdate = true;
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); tray.userData.follow(p); pose(); };
  figure.userData.follow(seat.p);
  let packed = false;
  return {
    flip(reduced) {
      packed = !packed;
      const reading = loom.flip(reduced);
      pose();
      return reading;
    },
    step(dt) { loom.step(dt); pose(); },
    reset() {
      if (packed) loom.flip(true);
      packed = false;
      loom.step(1);
      pose();
    },
  };
}
