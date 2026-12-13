import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

const bendRadius = 1.40, bendZ = -2.42;
const bayPinX = 0.29, bayPinZ = bendZ + bendRadius, bayArm = 0.68;

export function addPassingBay(H, C, green, seat, easel) {
  const ink = mix(green, C.ink, 0.65);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.032, edgeWidth: 0.019, pxPerUnit: 106 };
  const table = platform({ ...stock, print: stock, seed: 18510, w: 4.30, d: 3.12, h: 0.54,
    paints: {
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.08,0.06,4.16,3,0.17), C.green);
        const road = (g, width) => {
          g.save();
          g.strokeStyle = g.fillStyle;
          g.lineWidth = width;
          g.lineJoin = g.lineCap = 'round';
          g.beginPath();
          g.moveTo(-bendRadius,2.86);
          g.arc(0,-bendZ,bendRadius,Math.PI,2*Math.PI);
          g.lineTo(bendRadius,2.86);
          g.stroke();
          g.beginPath();
          g.moveTo(-0.75,1.22);
          g.quadraticCurveTo(-0.42,0.36,0.02,0.36);
          g.lineTo(0.53,0.36);
          g.quadraticCurveTo(0.86,0.36,1.12,1.60);
          g.stroke();
          g.restore();
        };
        P.layer(g => road(g,0.72), ink);
        P.layer(g => road(g,0.61), C.path);
        P.layer(g => {
          for (const x of [-1.82,1.82]) {
            for (const y of [0.32,0.65,0.98]) D.poly(g,[[x-0.09,y],[x+0.04,y],[x+0.12,y+0.15],[x-0.01,y+0.15]]);
          }
        }, C.plaza);
      },
      face(P) {
        P.fill(ink);
        P.layer(g => D.rect(g,-1.84,0.06,3.68,0.42,0.10), C.plaza);
        P.layer(g => {
          g.save();
          g.translate(0,0.25);
          g.scale(0.01,-0.01);
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = 'bold 32px Georgia, serif';
          g.fillText('Try the passing bay',0,0);
          g.restore();
        }, ink);
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-1.83,-0.37,3.66,0.11), C.gold);
      },
    },
  });
  table.name = 'Passing bay model';
  const hinge = new H.THREE.Group();
  hinge.position.z = 4.06;
  seat.group.add(hinge);
  hinge.add(table);

  function cartLink(name, x, z, radius, colour, side, seed) {
    const pin = new H.THREE.Group();
    pin.position.set(x,0.035,z);
    table.userData.deck.add(pin);
    const link = makeCard([[-0.10,-0.12],[0.10,-0.12],[0.11,radius],[0,radius+0.12],[-0.11,radius]], {
      ...stock, seed, folds: [], paint(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-0.037,0.07,0.074,radius-0.09,0.02), C.stone);
        P.layer(g => D.ell(g,0,0,0.083,0.083), C.gold);
      },
    });
    link.rotation.x = -Math.PI/2;
    link.rotation.z = Math.PI;
    if (side < 0) link.position.y = stock.thickness + 0.004;
    pin.add(link);
    const wagon = new H.THREE.Group();
    wagon.name = name;
    wagon.position.set(0,0.023,radius);
    pin.add(wagon);
    const cut = [[-0.49,0.15],[-0.37,0.13],[-0.33,0.045],[-0.25,0],[-0.16,0.03],[-0.11,0.13],
      [0.12,0.13],[0.17,0.04],[0.26,0],[0.34,0.04],[0.38,0.15],[0.55,0.21],[0.55,0.29],
      [0.38,0.26],[0.43,0.46],[-0.47,0.46]];
    const walls = [-1,1].map((face, i) => {
      const panel = makeCard(cut.map(([u,v]) => [side*u,v]), {
        ...stock, seed: seed+1+i, back: 'mirror', paint(P) {
          P.fill(ink);
          P.layer(g => D.poly(g,[[-0.43,0.44],[0.39,0.44],[0.32,0.22],[-0.39,0.22]].map(([u,v]) => [side*u,v])), colour);
          P.layer(g => {
            for (const u of [-0.25,0.26]) D.ell(g,side*u,0.12,0.071,0.071);
            g.fillRect(-0.27,0.34,0.54,0.05);
          }, C.gold);
        },
      });
      panel.position.z = face*0.18;
      wagon.add(panel);
      return panel;
    });
    const load = makeCard([[-0.39,0],[0.37,0],[0.37,0.36],[-0.39,0.36]], {
      ...stock, seed: seed+3, folds: ['top','bottom'], paint(P) {
        P.fill(colour);
        if (side > 0) {
          P.layer(g => D.rect(g,-0.30,0.04,0.58,0.28,0.04), C.plaza);
          P.layer(g => g.fillRect(-0.07,0,0.14,0.36), C.gold);
        } else {
          P.layer(g => {
            for (const u of [-0.28,-0.06,0.16]) D.rect(g,u,0.04,0.13,0.28,0.035);
          }, C.gold);
        }
      },
    });
    load.position.set(0,0.43,0.006);
    walls[1].add(load);
    return { pin, wagon, walls, load };
  }
  const waiting = cartLink('Green market cart',bayPinX,bayPinZ,bayArm,green,1,18520);
  const passing = cartLink('Brown market cart',0,bendZ,bendRadius,C.timber,-1,18525);

  let travel = 0, goal = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    hinge.rotation.x = seat.pivot.rotation.x;
    table.userData.follow(p);
    const rise = smooth(p,0.30,0.98);
    waiting.pin.rotation.y = (smooth(travel,0,0.39)-1)*Math.PI/2;
    waiting.wagon.rotation.y = -waiting.pin.rotation.y;
    passing.pin.rotation.y = (0.5-smooth(travel,0.43,1))*2.42;
    for (const cart of [waiting,passing]) {
      const fold = -(1-rise)*Math.PI/2;
      for (const wall of cart.walls) wall.rotation.x = fold;
      cart.walls[0].position.y = (1-rise)*stock.thickness;
      cart.load.rotation.x = -Math.PI/2-fold;
    }
  }
  const mount = seat.pivot.children[0], follow = mount.userData.follow;
  mount.userData.follow = p => { follow(p); pose(p); };
  pose(seat.p);

  return {
    flip(reduced) {
      goal = 1-goal;
      const reading = easel.flip(reduced);
      if (reduced) { travel = goal; pose(seat.p); }
      return reading;
    },
    step(dt) {
      easel.step(dt);
      if (travel === goal) return;
      travel += Math.sign(goal-travel)*Math.min(Math.abs(goal-travel),dt/1.8);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() {
      goal = travel = 0;
      easel.reset();
      pose(seat.p);
    },
  };
}
