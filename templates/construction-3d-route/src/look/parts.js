import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { brand } from '../brand.js'
import { skin } from './textures.js'

export const p = brand.palette
export const half = Math.PI/2
const paints = new Map()
export function paint(key) {
  if (key.isMaterial) return key
  if (!paints.has(key)) paints.set(key, new T.MeshStandardMaterial({color: p[key]}))
  return paints.get(key)
}
export function group(parent,x=0,y=0,z=0,angle=0) {
  const node = new T.Group()
  parent.add(node)
  node.position.set(x,y,z)
  node.rotation.y = angle
  return node
}
export function mesh(parent,geo,m,x,y,z) {
  const item = new T.Mesh(geo,paint(m))
  item.position.set(x,y,z)
  item.receiveShadow = item.castShadow = true
  parent.add(item)
  return item
}
const cube = new T.BoxGeometry()
export function box(parent,m,x,y,z,w,h,d,r=0) {
  const item = mesh(parent,r ? new RoundedBoxGeometry(w,h,d,2,r) : cube,m,x,y,z)
  if (!r) item.scale.set(w,h,d)
  return item
}
export function cylinder(parent,m,x,y,z,r,h,axis='y') {
  const obj = mesh(parent,new T.CylinderGeometry(r,r,h,20),m,x,y,z)
  if (axis==='z') obj.rotation.x=half
  if (axis==='x') obj.rotation.z=half
  return obj
}

const pipeSkin = skin('metal',[1,1],{color:p.dusk,side:T.DoubleSide})
export function pipe(parent,x,y,z,length,r=.155) {
  const rings = [[-length/2,r*.78],[-length/2,r],[length/2,r],[length/2,r*.78],[-length/2,r*.78]]
  const geo = new T.LatheGeometry(rings.map(([u,v])=>new T.Vector2(v,u)),24)
  mesh(parent,geo,pipeSkin,x,y,z).rotation.z=half
  for(const sign of [-1,1]) {
    mesh(parent,new T.TorusGeometry(r*.96,r*.09,6,24),'soil',x+sign*(length/2-.045),y,z).rotation.y=half
  }
}

export function blob(parent,x,z,w,d) {
  const plane = mesh(parent,new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:p.shadow,transparent:true,opacity:.38,depthWrite:false
  }),x,.012,z)
  plane.rotation.x=-half
  plane.scale.set(w,d,1)
  plane.castShadow=false
}

// Batch repeated trim and sleepers in their local coordinate system.
export function batch(root) {
  root.updateWorldMatrix(true,true)
  const inverse = root.matrixWorld.clone().invert()
  const sets = new Map()
  root.traverse(node=>{
    if(node.geometry!==cube) return
    if(!sets.has(node.material)) sets.set(node.material,[])
    sets.get(node.material).push(node)
  })
  for(const [mat,nodes] of sets) {
    if(nodes.length<2) continue
    const parts = new T.InstancedMesh(cube,mat,nodes.length)
    parts.castShadow = parts.receiveShadow = true
    nodes.forEach((node,i)=>{
      parts.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,node.matrixWorld))
      node.removeFromParent()
    })
    root.add(parts)
  }
}
