// tiny fake THREE: records what scene.js builds; run `node check.mjs`
const made = [];
class O { constructor(...a) { this.args = a; this.children = []; this.position = new V(); this.rotation = new V(); this.scale = new V(1, 1, 1); this.name = ''; made.push(this); } add(...c) { this.children.push(...c); return this; } lookAt() { this.looked = true; } }
class V { constructor(x = 0, y = 0, z = 0) { Object.assign(this, { x, y, z }); } set(x, y, z) { Object.assign(this, { x, y, z }); return this; } }
const K = n => class extends O { get type() { return n; } };
const THREE = new Proxy({ Vector3: V, Color: class { constructor(c) { this.c = c; } } }, { get: (t, k) => t[k] || (t[k] = K(k)) });
const m = await import('./scene.js');
const r = m.build(THREE);
const walk = (o, out = []) => { out.push(o); (o.children || []).forEach(c => walk(c, out)); return out; };
const all = walk(r.scene);
const meshes = all.filter(o => o.type === 'Mesh');
const snap = () => JSON.stringify(all.map(o => [o.position, o.rotation]));
r.update(1.5); const a = snap(); r.update(0); r.update(1.5); const b = snap(); r.update(2.5); const c = snap();
console.log(JSON.stringify({ scene: r.scene?.type, camera: r.camera?.type, looked: !!r.camera?.looked, meshes: meshes.length,
  unnamed: meshes.filter(o => !o.name).length, names: meshes.map(o => o.name), lights: all.filter(o => /Light/.test(o.type)).map(o => o.type),
  reproducible: a === b, moves: a !== c }));
