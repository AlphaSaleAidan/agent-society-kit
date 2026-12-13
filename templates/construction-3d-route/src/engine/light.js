import * as T from 'three'
import { LIGHT } from '../look/textures.js'
import { brand } from '../brand.js'

/** @returns {(x:number)=>void} Track the active board segment with the shadow frustum. */
export function light(scene, renderer, phone) {
  scene.background = new T.Color(brand.palette.table)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.setPixelRatio(phone ? 1 : Math.min(devicePixelRatio, 1.5))
  renderer.shadowMap.enabled = !phone
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight(LIGHT.sun, LIGHT.sunIntensity)
  sun.castShadow = !phone
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = .009
  sun.shadow.bias = -.00015
  sun.shadow.radius = 3
  Object.assign(sun.shadow.camera, { left: -11, right: 11, bottom: -10, top: 10, far: 35 })
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun, sun.target, new T.HemisphereLight(LIGHT.sky, LIGHT.ground, LIGHT.hemi))
  return x => {
    sun.position.fromArray(LIGHT.direction)
    sun.position.x += x
    sun.target.position.x = x
  }
}
