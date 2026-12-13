import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function type(g, word, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 0, 0);
  g.restore();
}

export function addFinchSample(H, C, guilds, seat, cabinet, pairing) {
  const wheel = cabinet.getObjectByName('Model and method wheel');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.046, edgeWidth: 0.026, pxPerUnit: 105 };
  const slate = mix(guilds.sheriff.color, C.ink, 0.35);
  const rust = guilds.website.color;
  const rack = new H.THREE.Group();
  rack.position.set(0, 0, 2.0);
  cabinet.add(rack);

  // Each cheek opens perpendicular to the slip and carries one end of its axle.
  const cheeks = [-1, 1].map(side => {
    const cheek = makeCard([[-0.58,0],[0.56,0],[0.37,0.27],[0.17,1.10],
      [0.07,1.19],[-0.11,1.18],[-0.21,1.04],[-0.32,0.33]], {
      ...stock, seed: 18670, back: 'mirror', paint(P) {
        P.fill(slate);
        P.layer(g => D.poly(g,[[-0.43,0.10],[0.40,0.10],[0.23,0.32],[-0.23,0.32]]), rust);
        P.layer(g => D.ell(g,0,1.03,0.135,0.135), C.gold);
        P.layer(g => D.ell(g,0,1.03,0.062,0.062), C.ink);
      },
    });
    cheek.position.x = side * 1.79;
    rack.add(cheek);
    return cheek;
  });

  const slip = makeCard([[-1.84,-0.06],[-1.68,-0.06],[-1.68,-0.61],[-1.54,-0.75],
    [1.54,-0.75],[1.68,-0.61],[1.68,-0.06],[1.84,-0.06],[1.84,0.06],[1.68,0.06],
    [1.68,0.61],[1.54,0.75],[-1.54,0.75],[-1.68,0.61],[-1.68,0.06],[-1.84,0.06]], {
    ...stock, folds: [], backRes: 1, seed: 18672,
    paint(P) {
      P.fill(slate);
      for (const [i,x] of [-0.79,0.79].entries()) {
        P.layer(g => D.rect(g,x-0.72,-0.49,1.44,0.98,0.07), C.wall);
        P.layer(g => {
          D.rect(g,x-0.41,-0.48,0.14,0.45,0.03);
          D.rect(g,x-0.56,-0.10,0.46,0.10,0.04);
        }, C.timber);
        const bx = x + (i ? 0.20 : -0.26), by = i ? 0.17 : 0.10;
        P.layer(g => {
          D.poly(g,[[bx-0.14,by],[bx-0.40,by+0.10],[bx-0.34,by-0.09],[bx-0.12,by-0.11]]);
          D.ell(g,bx,by,0.23,0.15,0.20);
          D.ell(g,bx+0.15,by+0.12,0.14,0.14);
        }, rust);
        P.layer(g => {
          D.poly(g,[[bx+0.27,by+0.15],[bx+0.40,by+0.10],[bx+0.26,by+0.06]]);
          D.ell(g,bx+0.18,by+0.15,0.035,0.035);
        }, C.ink);
        P.layer(g => D.poly(g,i
          ? [[bx+0.04,by],[bx-0.20,by+0.29],[bx-0.29,by+0.25],[bx-0.17,by],[bx-0.06,by-0.05]]
          : [[bx+0.04,by+0.05],[bx-0.05,by-0.07],[bx-0.23,by-0.08],[bx-0.13,by+0.04]]), C.gold);
      }
      P.layer(g => {
        for (const y of [-0.65,0.55]) {
          for (let j = -4; j <= 4; j++) D.rect(g,j*0.34-0.08,y,0.16,0.10,0.025);
        }
      }, C.path);
    },
    back(P) {
      P.fill(C.wall);
      // The kit mirrors the back along x. A half turn of the axle reverses y as well.
      P.layer(g => D.rect(g,-1.53,-0.61,3.06,0.51,0.09), slate);
      P.layer(g => { g.rotate(Math.PI); type(g,'finch,2',0,0.35,43); }, C.path);
      P.layer(g => {
        g.rotate(Math.PI);
        D.rect(g,-1.47,-0.58,1.79,0.54,0.10);
        D.rect(g,0.44,-0.58,1.03,0.54,0.10);
      }, C.gold);
      P.layer(g => { g.rotate(Math.PI); type(g,'finch',-0.58,-0.31,39); type(g,'2',0.95,-0.31,39); }, C.ink);
    },
  });
  slip.name = 'Finch practice slip';
  slip.position.y = 1.03;
  rack.add(slip);

  function pose(p) {
    const rise = H.THREE.MathUtils.smoothstep(p, 0.34, 0.96);
    cheeks[0].rotation.y = -rise * Math.PI / 2;
    cheeks[1].rotation.y = rise * Math.PI / 2;
    slip.rotation.x = -(0.59 + wheel.rotation.z) * rise;
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(p); };
  pose(seat.p);
  return {
    flip(reduced) { const reading = pairing.flip(reduced); pose(seat.p); return reading; },
    step(dt) { pairing.step(dt); pose(seat.p); },
    reset() { pairing.reset(); pose(seat.p); },
  };
}
