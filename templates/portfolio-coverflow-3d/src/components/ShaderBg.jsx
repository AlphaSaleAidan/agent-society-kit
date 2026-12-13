"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

// Full-screen WebGL background: two soft colour fields drifting over the paper colour.
// Colours come from the CSS palette (--paper, --accent, --teal) so changing globals.css re-themes it.
const frag = `
uniform float uTime; uniform vec2 uRes; uniform vec3 uPaper, uA, uB;
float blob(vec2 p, vec2 c, float r) { return smoothstep(r, 0.0, length(p - c)); }
void main() {
  vec2 p = gl_FragCoord.xy / uRes; p.x *= uRes.x / uRes.y;
  float t = uTime * 0.05;
  vec2 ca = vec2(0.25 + 0.15 * sin(t * 1.3), 0.75 + 0.1 * cos(t * 1.1));
  vec2 cb = vec2(uRes.x / uRes.y - 0.3 + 0.12 * cos(t), 0.3 + 0.12 * sin(t * 1.7));
  float fade = smoothstep(0.0, 0.4, gl_FragCoord.y / uRes.y); // colour fades to paper at the bottom edge
  vec3 col = uPaper;
  col = mix(col, uA, 0.22 * fade * blob(p, ca, 0.9));
  col = mix(col, uB, 0.16 * fade * blob(p, cb, 0.8));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.015 * fade; // faint grain
  gl_FragColor = vec4(col, 1.0);
}`;

export default function ShaderBg() {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" }); }
    catch { return; } // no WebGL: the page keeps its flat paper background
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    el.appendChild(renderer.domElement);

    const css = getComputedStyle(document.documentElement);
    // raw sRGB in, raw out: the shader skips three colour management so it matches the CSS exactly
    const color = (v) => new THREE.Color().setStyle(css.getPropertyValue(v).trim(), THREE.LinearSRGBColorSpace);
    const uniforms = {
      uTime: { value: 0 }, uRes: { value: new THREE.Vector2() },
      uPaper: { value: color("--paper") }, uA: { value: color("--accent") }, uB: { value: color("--teal") },
    };
    const scene = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({ uniforms, fragmentShader: frag, vertexShader: "void main(){gl_Position=vec4(position,1.0);}" });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    scene.add(mesh);
    const cam = new THREE.Camera();

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.getDrawingBufferSize(uniforms.uRes.value);
      renderer.render(scene, cam);
    };
    resize();
    window.addEventListener("resize", resize);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const tick = (ms) => { uniforms.uTime.value = ms / 1000; renderer.render(scene, cam); raf = requestAnimationFrame(tick); };
    if (!still) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      mesh.geometry.dispose(); mat.dispose(); renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="bg" ref={host} aria-hidden="true" />;
}
