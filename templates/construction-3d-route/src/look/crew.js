import { outfits } from './worker.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as THREE from 'three'
import { brand } from '../brand.js'

const { orange, skinA, skinB, skinC, skinD } = brand.palette
const { asphalt, concrete, soil, dusk } = brand.palette
const yellow = brand.palette.paintedMetal
const denim = brand.palette.denim
const { sin, PI } = Math
const up = new THREE.Vector3(0, 1, 0)

function pivot(parent, x = 0, y = 0, z = 0) {
  const node = new THREE.Group()
  parent.add(node)
  node.position.set(x, y, z)
  return node
}

const props = new Map()
const finish = new THREE.MeshStandardMaterial({ vertexColors: true })

function equipment(role, phone) {
  const prop = new THREE.Group()
  if (!props.has(role)) {
    const parts = []
    function part(color, x, y, z, w, h, d) {
      const geometry = new THREE.BoxGeometry()
      geometry.scale(w, h, d).translate(x, y, z)
      const count = geometry.attributes.position.count
      const colors = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
      const c = new THREE.Color(color)
      for (let i = 0; i < count; i++) colors.setXYZ(i, c.r, c.g, c.b)
      geometry.setAttribute('color', colors)
      parts.push(geometry)
    }
    if (role === 'foreman') {
      part(dusk, 4, 0, 0, 11, 13, 1)
      part(brand.palette.fiber, 4, 0, -.6, 9, 11, .3)
    }
    if (role === 'level') {
      part(yellow, 5, 0, 0, 32, 3, 2)
      for (const x of [-7, 5, 17]) part(dusk, x, 0, 0, 3, 1.8, 2.1)
      part(brand.palette.leaf, 5, 0, 0, 2, 1, 2.2)
    }
    props.set(role, parts.length ? mergeGeometries(parts) : null)
  }
  if (props.get(role)) prop.add(new THREE.Mesh(props.get(role), finish))
  prop.traverse(node => { node.castShadow = !phone })
  return prop
}

/**
 * @param {THREE.Object3D} scene
 * @param {{phone:boolean,height:number,people:Array<{role:string,x:number,z:number,facing?:number}>}} options
 */
export function crew(scene, { phone = false, height = phone ? .559 : .43, people }) {
  const workers = []
  const batches = [], shapes = [], tools = []
  let opacity = 0
  const local = new THREE.Matrix4(), inverse = new THREE.Matrix4()
  function shape(geometry) {
    const nodes = []
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial(), people.length * 24)
    shapes.push(mesh)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.castShadow = !phone
    scene.add(mesh)
    batches.push(() => {
      if (!mesh.visible) return
      nodes.forEach((node, i) => mesh.setMatrixAt(i, local.multiplyMatrices(inverse, node.matrixWorld)))
      mesh.instanceMatrix.needsUpdate = true
    })
    return (parent, color, x, y, z, w, h, depth) => {
      const node = pivot(parent, x, y, z)
      node.scale.set(w, h, depth)
      mesh.setColorAt(nodes.length, new THREE.Color(color))
      mesh.count = nodes.push(node)
      return node
    }
  }
  const segments = phone ? 8 : 12
  const round = shape(new THREE.SphereGeometry(.5, segments, phone ? 6 : 8))
  const dome = shape(new THREE.SphereGeometry(.5, segments, 5, 0, PI * 2, 0, PI / 2))
  const cylinder = shape(new THREE.CylinderGeometry(.5, .5, 1, segments))
  const capsule = shape(new THREE.CapsuleGeometry(.5, 2, phone ? 2 : 3, segments).scale(1, 1 / 3, 1))
  const smooth = THREE.MathUtils.smoothstep
  const v = () => new THREE.Vector3()
  const axis = v()
  const shadow = phone && new THREE.InstancedMesh(new THREE.CircleGeometry(12, 12),
    new THREE.MeshBasicMaterial({ color: asphalt, transparent: true, opacity: .32, depthWrite: false }), people.length)
  if (shadow) {
    shadow.frustumCulled = false
    scene.add(shadow)
  }

  function span(node, a, b) {
    node.position.lerpVectors(a, b, .5)
    axis.subVectors(b, a)
    node.scale.y = axis.length() + node.scale.x * .85
    node.quaternion.setFromUnitVectors(up, axis.normalize())
  }

  function person(name, i) {
    const root = pivot(scene)
    workers.push(root)
    root.name = name
    root.scale.setScalar(height / 43 * (name === 'carry' ? 1 : 1 + .05 * sin(i * 2.4)))
    if (shadow) {
      const blob = pivot(root, 0, .3)
      blob.rotation.x = -PI / 2
      batches.push(() => {
        blob.updateWorldMatrix(true, false)
        shadow.setMatrixAt(i, local.multiplyMatrices(inverse, blob.matrixWorld))
      })
    }

    const skin = [skinA, skinB, skinC, skinD][i % 4]
    const hat = name === 'foreman' ? concrete : [yellow, concrete, orange][i % 3]
    const vest = i % 3 === 0 ? orange : brand.palette.vest
    const pants = i % 2 ? denim : brand.palette.pants
    const figure = pivot(root)
    const waist = pivot(figure, 0, 20)
    round(waist, pants, 0, .5, 0, 9, 6, 6.5)
    capsule(waist, dusk, 0, 7.8, 0, 9.3, 16, 6.6)
    capsule(waist, vest, 0, 7.5, 0, 10, 15, 7.2)
    for (const y of [4.4, 7.6]) cylinder(waist, concrete, 0, y, 0, 10.18, 1.14, 7.38)
    cylinder(waist, asphalt, 0, 1.9, 0, 9.6, 1, 7)
    cylinder(waist, skin, 0, 15.6, 0, 3.4, 3.5, 3.4)
    const head = pivot(waist, 0, 18.7, .45)
    head.scale.setScalar(phone ? 1.1 : 1)
    round(head, skin, 0, 0, 0, 5.1, 5.75, 5.4)
    round(head, soil, 0, .2, -1.1, 5.26, 4.6, 4)
    round(head, skin, 0, -.45, 2.57, 1, 1.4, 1.24)
    dome(head, hat, 0, 1.38, 0, 6.75, 5.9, 7)
    cylinder(head, hat, 0, 1.24, .48, 7.56, .58, 8.5)
    round(head, hat, 0, 3.57, 0, 1.15, 2, 5)
    const hands = []
    const joints = []
    for (const side of [-1, 1]) {
      round(head, skin, side * 2.45, -.22, 0, .9, 1.52, 1)
      round(head, dusk, side * 1.12, .18, 2.39, 1.94, 1.15, .64).rotation.y = side * .39
      const boot = pivot(figure)
      capsule(boot, asphalt, 0, -1.52, 1, 4.1, 7.1, 2.96).rotation.x = PI / 2
      cylinder(boot, soil, 0, 0, 0, 4.24, 2.6, 4.45)
      const thigh = capsule(figure, pants, 0, 0, 0, 4.55, 1, 4.75)
      const shin = capsule(figure, pants, 0, 0, 0, 3.93, 1, 4.06)
      const sleeve = capsule(figure, denim, 0, 0, 0, 3.8, 1, 3.92)
      const forearm = capsule(figure, denim, 0, 0, 0, 3.16, 1, 3.2)
      const glove = round(figure, brand.palette.glove, 0, 0, 0, 3.24, 3.94, 3.32)
      const hand = glove.position
      hands.push(hand)
      const hip = v(), knee = v(), shoulder = v(), elbow = v()
      joints.push((stride, crouch, step) => {
        hip.set(side * 2.25, 0, 0).add(waist.position)
        boot.position.set(side * 3.35, 3 + 1.9 * Math.max(0, side * step), side * (1.55 + stride * 15))
        boot.rotation.y = side * .14
        knee.lerpVectors(hip, boot.position, .5)
        knee.z += Math.sqrt(Math.max(1, 76 - hip.distanceToSquared(boot.position) / 4))
        knee.x += side * crouch
        span(thigh, hip, knee)
        span(shin, knee, boot.position)
        shoulder.set(side * 4.88, 12, 0).applyQuaternion(waist.quaternion).add(waist.position)
        elbow.lerpVectors(shoulder, hand, .5)
        const bend = Math.sqrt(Math.max(1, 62 - shoulder.distanceToSquared(hand) / 4))
        elbow.x += side * bend * .53
        elbow.y -= bend * .74 * smooth(hand.z - shoulder.z, 0, 9)
        elbow.z -= bend * .62
        span(sleeve, shoulder, elbow)
        span(forearm, elbow, hand)
      })
    }

    return { root, figure, head, waist, hands, joints }
  }

  const jobs = people.map(({ role, x, z, facing = 0 }, i) => {
    const p = person(role, i)
    const { root, waist, head, hands, joints } = p
    root.position.set(x, 0, z)
    root.rotation.y = facing
    const tool = equipment(role, phone)
    root.add(tool)
    tools.push(tool)
    return time => {
      const t = time + .57 * i
      if (role === 'foreman') tool.rotation.x = -.8
      opacity = dress(i, t)
      if (opacity === 1) {
        if (p.figure.parent) p.figure.removeFromParent()
        return
      }
      const sway = sin(1.65 * t)
      waist.position.set(.62 * sway, 20 + .16 * sway, 0)
      waist.rotation.set(.05, 0, -.035 * sway)
      head.rotation.set(0, .4 * sin(1.25 * t + .7 * sin(t)), 0)
      hands[0].set(-6.6, waist.position.y - 2, 2)
      hands[1].set(6.6, waist.position.y - 2, 2)
      if (tool.children.length || role === 'carry') {
        hands[0].set(-6, 24, 10)
        if (tool.parent === root) tool.position.copy(hands[0])
        hands[1].set(5, 24, 10)
      }
      if (role === 'guide') hands[1].set(11, 36 + 4 * sin(t * 3), 6)
      for (const solve of joints) solve(0, 0, 0)
      root.updateMatrixWorld()
    }
  })
  const dress = outfits(workers, tools, phone, shapes[0])
  function update(t) {
    scene.updateWorldMatrix(true, false)
    inverse.copy(scene.matrixWorld).invert()
    for (const run of jobs) run(t)
    for (const mesh of shapes) {
      mesh.visible = opacity < 1
      mesh.material.transparent = opacity > 0
      mesh.material.opacity = 1 - opacity
    }
    for (const upload of batches) upload()
    if (shadow) shadow.instanceMatrix.needsUpdate = true
  }
  return { workers, update }
}
