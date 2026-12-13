import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addRibbonVane(H, C, guilds, seat, ribbons) {
  const ridge = seat.pivot.getObjectByName('Guild ribbon stand').userData.ridge;
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.043, edgeWidth: 0.025, pxPerUnit: 110 };
  const red = guilds.grader.color;
  const ink = mix(red, C.ink, 0.72);
  const spindle = makeCard([[-0.28,0],[0.28,0],[0.17,0.36],[0.14,1.48],
    [0.03,1.61],[-0.14,1.48],[-0.17,0.36]], {
    ...stock, seed: 18400, paint(P) {
      P.fill(ink);
      P.layer(g => g.fillRect(-0.085,0.22,0.12,1.21), C.gold);
      P.layer(g => D.ell(g,0,1.36,0.11,0.11), C.wall);
    },
  });
  spindle.position.z = -0.075;
  ridge.add(spindle);

  function print(P, reverse) {
    const side = reverse ? 1 : -1;
    const coat = reverse ? C.timber : red;
    const xAt = distance => side * (distance - 1.47);
    const layer = (points, color) => P.layer(g => D.poly(g, points.map(([x,y]) => [xAt(x),y])), color);
    P.fill(coat);
    layer([[0.04,0.62],[0.98,0.71],[1.66,0.49],[2.04,0.52],[1.70,0.14],[0.64,0.15]], ink);
    layer([[0.26,0.56],[0.99,0.60],[1.52,0.44],[1.12,0.41]], C.plaza);
    layer([[2.22,0.72],[2.53,0.73],[2.94,0.49],[2.40,0.47]], C.gold);
    P.layer(g => D.ell(g,xAt(2.20),0.81,0.078,0.078), C.ink);
    P.layer(g => D.rect(g,xAt(1.20)-0.88,-0.30,1.76,0.47,0.12), C.path);
    P.layer(g => {
      g.save();
      g.translate(xAt(1.20),-0.075);
      g.scale(0.01,-0.01);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 38px Georgia, serif';
      g.fillText(reverse ? '2 of 2' : '3 wins',0,0);
      g.restore();
    }, ink);
  }
  const bird = makeCard([[0,0],[0,0.64],[-0.25,0.91],[-0.84,0.69],[-1.33,0.71],
    [-1.63,0.88],[-1.80,1.07],[-2.11,1.13],[-2.36,1.01],[-2.49,0.77],
    [-2.94,0.51],[-2.48,0.45],[-2.39,0.13],[-2.10,-0.18],[-1.90,-0.36],
    [-0.39,-0.36],[-0.20,-0.12]].map(([x,y]) => [x+1.47,y]), {
    ...stock, folds: ['right'], backRes: 1, seed: 18402,
    paint: P => print(P,false), back: P => print(P,true),
  });
  const hinge = new H.THREE.Group();
  hinge.name = 'Finch and Wren score vane';
  hinge.position.set(-0.10,1.43,0.05);
  spindle.add(hinge);
  bird.position.x = -1.47;
  hinge.add(bird);

  const turn = new FlapSpring({ size: 0.45 });
  function pose(p) {
    // Pack the vane on the left as the ridge folds back onto the page.
    hinge.rotation.y = Math.PI * turn.p * H.THREE.MathUtils.smoothstep(p,0.55,0.97);
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(p); };
  pose(seat.p);
  return {
    flip(reduced) {
      const rate = 1 - turn.target;
      ribbons.flip(reduced);
      if (reduced) turn.reset(rate);
      else turn.set(rate);
      pose(seat.p);
      return rate ? 'Wren wins both her trials. Her 100% turns the vane past Finch’s 75%.'
        : 'Finch wins three bridge trials to Wren’s two. The vane points to Finch for most wins.';
    },
    step(dt) {
      ribbons.step(dt);
      if (turn.atRest) return;
      turn.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() {
      if (turn.target) ribbons.flip(true);
      else ribbons.step(2);
      turn.reset(0);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
