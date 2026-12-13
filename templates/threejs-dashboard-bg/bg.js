import * as THREE from 'three';

export function field(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
  camera.position.z = 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const geometry = new THREE.BufferGeometry();
  const material = new THREE.PointsMaterial({
    color: getComputedStyle(canvas).color, size: 1.7, transparent: true, opacity: .65
  });
  scene.add(new THREE.Points(geometry, material));
  let states = [];
  let timer;
  let phase = 0;

  function draw() {
    clearTimeout(timer);
    if (document.hidden || !states.length) return;
    const points = geometry.attributes.position;
    states.forEach((state, i) => {
      const x = i / (states.length - 1);
      const pulse = state === 'operational' ? 0 : .14 * Math.cos(phase * 2);
      for (let j = 0; j < 24; j++) {
        const y = .33 * Math.sin(8*x + j*.08 + phase) + .22 * Math.cos(13*x - phase)
          + (j - 12) * .031 + pulse;
        points.setXYZ(i*24+j, 2*x-1, y, 0);
      }
    });
    points.needsUpdate = true;
    renderer.render(scene, camera);
    if (!reduced.matches) {
      phase += .012;
      timer = setTimeout(draw, 50);
    }
  }

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change', draw);
  document.addEventListener('visibilitychange', draw);
  return next => {
    if (next.length !== states.length) {
      geometry.dispose();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(next.length * 72), 3));
      geometry.boundingSphere = null;
    }
    states = next;
    resize();
  };
}
