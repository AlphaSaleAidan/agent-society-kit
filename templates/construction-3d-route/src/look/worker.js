import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { brand } from '../brand.js'

const { orange, skinA, skinB, skinC, skinD } = brand.palette
const { concrete, dusk } = brand.palette
const vests = [orange, brand.palette.vest]
const skins = [skinA, skinB, skinC, skinD]
const materials = new Map()
const templates = new Map()
const pending = new WeakMap()
const readiness = new WeakMap()
const loader = new GLTFLoader()

function paint(color) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .8 }))
  return materials.get(color)
}

function vest(color) {
  const key = 'vest-' + color
  if (!materials.has(key)) {
    const data = new Uint8Array(128 * 4)
    const trim = new T.Color(concrete).convertLinearToSRGB().toArray().map(v => v*255)
    const fabric = new T.Color(color).convertLinearToSRGB()
    for (let i = 0; i < 128; i++) {
      const stripe = (i >= 16 && i < 25) || (i >= 39 && i < 48)
      data.set(stripe ? [...trim, 255] : [fabric.r * 255, fabric.g * 255, fabric.b * 255, 255], i * 4)
    }
    const map = new T.DataTexture(data, 1, 128)
    map.colorSpace = T.SRGBColorSpace
    map.generateMipmaps = true
    map.minFilter = T.LinearMipmapLinearFilter
    map.magFilter = T.LinearFilter
    map.needsUpdate = true
    materials.set(key, new T.MeshStandardMaterial({ map, roughness: .85 }))
  }
  return materials.get(key)
}

function load(type) {
  if (!templates.has(type)) templates.set(type, loader.loadAsync('/models/' + type + '-crew.glb').then(gltf => {
    const { scene, animations } = gltf
    const sole = []
    scene.traverse(mesh => {
      if (!mesh.isSkinnedMesh) return
      const g = mesh.geometry
      const { position, uv } = g.attributes
      if (mesh.name === 'Worker_Feet_1' || type === 'human') {
        const seen = new Set()
        for (let i = 0; i < position.count; i++) {
          const v = new T.Vector3().fromBufferAttribute(position, i)
          const key = v.toArray().join()
          if ((type === 'human' ? v.y < .006 : v.z < .0002) && !seen.has(key)) sole.push(i)
          seen.add(key)
        }
      }
      if (mesh.material.name === 'Worker_Vest') {
        for (let i = 0; i < position.count; i++) uv.setXY(i, .5, (position.getZ(i) * 100 - 1.03) / .53)
      }
      if (type === 'human') {
        const colors = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
        const color = new T.Color()
        for (let i = 0; i < position.count; i++) {
          const h = position.getY(i) / .08
          color.set(h < .51 ? dusk : h > .9 ? brand.palette.paintedMetal : h > .78 ? skins[3] : h > .6 && h < .64 ? concrete : orange)
          colors.setXYZ(i, color.r, color.g, color.b)
        }
        g.setAttribute('color', colors)
        mesh.material = new T.MeshStandardMaterial({ vertexColors: true })
      }
    })
    return { scene, sole, clips: Object.fromEntries(animations.map(a => [a.name.split('|').pop(), a])) }
  }))
  return templates.get(type)
}

function uniform(mesh, i, role) {
  switch (mesh.material.name) {
    case 'Worker_Vest': return vest(vests[i % 2])
    case 'Worker_Yellow': return paint(mesh.name.includes('Head')
      ? role === 'foreman' ? concrete : [brand.palette.paintedMetal, concrete, orange][i % 3] : concrete)
    case 'Brown': return paint(i % 2 ? dusk : brand.palette.pants)
    case 'Brown2': return paint(brand.palette.asphalt)
    case 'LightBrown': return paint(brand.palette.denim)
    case 'Skin': return paint(skins[i % 4])
    default: return mesh.material
  }
}

// Collect only teams drawn by this camera. The microtask runs after the render,
// including on pages which draw just one still before waiting for assets.
function rank(camera, entries, phone) {
  let list = pending.get(camera)
  if (!list) {
    list = new Set()
    pending.set(camera, list)
    queueMicrotask(() => {
      pending.delete(camera)
      const point = new T.Vector3()
      const ranked = [...list]
      for (const entry of ranked) {
        point.setFromMatrixPosition(entry.root.matrixWorld)
        point.project(camera)
        const offscreen = Math.max(Math.abs(point.x), Math.abs(point.y)) > 1.12 || Math.abs(point.z) > 1
        entry.distance = offscreen ? Infinity : Math.hypot(point.x, point.y) - (entry.far ? 0 : .08)
      }
      ranked.sort((a, b) => a.distance - b.distance)
      ranked.forEach((entry, i) => {
        entry.far = i >= (phone ? 6 : 14) || !Number.isFinite(entry.distance)
      })
    })
  }
  for (const entry of entries) list.add(entry)
}

function rig(template, entry, phone, draw, fading) {
  const { root, tool, index, far } = entry
  const role = root.name
  const model = clone(template.scene)
  model.scale.setScalar(43 / (far ? 5.52 : 1.82))
  root.add(model)
  const mixer = new T.AnimationMixer(model)
  const bones = {}
  const surfaces = []
  model.traverse(node => {
    if (node.isBone) bones[node.name] = node
    if (!node.isSkinnedMesh) return
    node.castShadow = !phone
    if (draw && !surfaces.length) {
      node.onAfterRender = draw
      node.frustumCulled = false
    }
    node.material = uniform(node, index, role)
    surfaces.push([node, node.material])
  })
  const hand = bones.WristR || bones.RightHand
  const grip = new T.Group()
  hand.add(grip)
  grip.add(tool)
  tool.position.setScalar(0)
  const relative = new T.Matrix4()
  const scale = new T.Vector3()
  const origin = new T.Vector3()
  const edits = []
  function bend(bone, angle) {
    edits.push([bone, bone.quaternion.clone()])
    bone.rotateX(angle)
  }
  const direction = new T.Vector3()
  const axis = new T.Vector3()
  const q = new T.Quaternion()
  function aim(bone, x, y, z) {
    edits.push([bone, bone.quaternion.clone()])
    bone.parent.updateWorldMatrix(true, false)
    relative.copy(bone.parent.matrixWorld).invert().multiply(root.matrixWorld)
    direction.set(x, y, z).transformDirection(relative)
    axis.set(0, 1, 0).applyQuaternion(bone.quaternion)
    bone.quaternion.premultiply(q.setFromUnitVectors(axis, direction))
  }
  const feet = surfaces.find(([mesh]) => far || mesh.name === 'Worker_Feet_1')[0]
  function ground() {
    // Skinning uses bindMatrixInverse, refreshed by updateMatrixWorld.
    model.position.y = 0
    root.updateWorldMatrix(true, false)
    model.updateMatrixWorld(true)
    relative.copy(root.matrixWorld).invert().multiply(feet.matrixWorld)
    let low = Infinity
    for (const i of template.sole) {
      feet.getVertexPosition(i, origin).applyMatrix4(relative)
      low = Math.min(low, origin.y)
    }
    model.position.y = -low
  }
  const action = mixer.clipAction(template.clips.Idle)
  action.play()
  let previousTime
  function animate(t, opacity) {
    if (opacity < 1 || surfaces[0][0].material !== surfaces[0][1]) {
      for (const [mesh, base] of surfaces) {
        if (opacity === 1) mesh.material = base
        else {
          if (!fading.has(base)) {
            const temp = base.clone()
            temp.transparent = true
            fading.set(base, temp)
          }
          mesh.material = fading.get(base)
          mesh.material.opacity = opacity
        }
      }
    }
    if (far && Math.abs(t - previousTime) < .1) return
    for (const [bone, rotation] of edits) bone.quaternion.copy(rotation)
    edits.length = 0
    previousTime = t
    mixer.setTime(t)
    if (!far) {
      if (role === 'level') bend(bones.Chest, .48 + .08 * Math.sin(t * 2))
      if (role === 'guide') {
        aim(bones.UpperArmL, .85, .4, .45)
        aim(bones.LowerArmL, .25 * Math.sin(3 * t), 1, .15)
      } else {
        for (const side of ['L', 'R']) {
          const sign = side === 'L' ? 1 : -1
          aim(bones['UpperArm' + side], .25 * sign, -1, .18)
          aim(bones['LowerArm' + side], -.12 * sign, role === 'foreman' ? .28 : -.3, 1)
        }
      }
    }
    ground()
    // Cancel wrist twist and the FBX export scale, preserving the moving palm.
    hand.updateWorldMatrix(true, false)
    relative.copy(root.matrixWorld).invert().multiply(hand.matrixWorld)
    relative.decompose(origin, grip.quaternion, scale)
    grip.quaternion.invert()
    grip.scale.setScalar(1 / scale.x)
    grip.position.set(0, 2.1 / scale.x, 0)
  }
  return { far, animate, remove() {
    model.removeFromParent()
    for (const skeleton of new Set(surfaces.map(([mesh]) => mesh.skeleton))) skeleton.dispose()
  } }
}

export function previewReady(workers) {
  return readiness.get(workers)
}

/** @param {import('three').Group[]} workers */
export function outfits(workers, tools, phone, fallback) {
  const entries = workers.map((root, index) => ({ root, index, tool: tools[index], far: false }))
  const fading = new Map()
  let assets, start, opacity = 0, requested = false
  let resolve, reject
  const ready = new Promise((ok, fail) => { resolve = ok; reject = fail })
  readiness.set(workers, ready)
  ready.catch(error => console.warn('Keeping procedural crew', error))
  function draw(renderer, scene, camera) {
    if (!requested) {
      requested = true
      queueMicrotask(async () => {
        try {
          assets = await Promise.all([load('worker'), load('human')])
          start = performance.now()
          resolve()
        } catch (error) { reject(error) }
      })
    }
    rank(camera, entries, phone)
  }
  fallback.onAfterRender = draw
  return function dress(i, t) {
    const entry = entries[i]
    if (!assets) return 0
    if (!i && opacity < 1) {
      fallback.onAfterRender = T.Object3D.prototype.onAfterRender
      opacity = Math.min(1, (performance.now() - start) / 400)
      if (opacity === 1) {
        for (const material of fading.values()) material.dispose()
        fading.clear()
      }
    }
    if (entry.rig?.far !== entry.far) {
      entry.rig?.remove()
      entry.rig = rig(assets[+entry.far], entry, phone, i === 0 ? draw : null, fading)
    }
    entry.rig.animate(t, opacity)
    return opacity
  }
}
