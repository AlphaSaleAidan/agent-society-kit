import * as T from 'three'
import { brand } from '../brand.js'

const p = brand.palette
export const LIGHT = { sun: p.sun, sky: p.sky, ground: p.ground, sunIntensity: 2.6, hemi: .74, direction: [-11.09, 8.4, 4.59] }
const cache = new Map()
const { lerp, smoothstep } = T.MathUtils
function noise(x, y, n) {
  const a = Math.floor(x), b = Math.floor(y)
  const value = (i, j) => {
    const h = Math.sin((i % n) * 89.7 + (j % n) * 75.1 + n) * 43758.5453
    return h - Math.floor(h)
  }
  const u = smoothstep(x - a, 0, 1)
  const row = j => lerp(value(a, j), value(a + 1, j), u)
  return lerp(row(b), row(b + 1), smoothstep(y - b, 0, 1))
}

function tile(name) {
  const canvas = document.createElement('canvas')
  const size = canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const pixels = ctx.createImageData(size, size)
  const base = new T.Color(name === 'soil' ? p.earth : p[name])
  const low = base.clone().multiplyScalar(name === 'paintedMetal' ? .82 : .47)
  const high = base.clone().multiplyScalar(1.52)
  const mortar = new T.Color(p.mortar)
  const color = new T.Color()
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sample = n => noise(x*n/size, y*n/size, n)
    let v = .38 * sample(4) + .24 * sample(16) + .38 * sample(128)
    if (name === 'gravel' || name === 'edge') v = .65 * sample(64) + .35 * sample(128)
    if (name === 'wood') v = .4 * v + .6 * noise(x/40, y/2, 64)
    const row = Math.floor(y/8)
    const col = (x + 8*(row%2)) % 128
    const masonry = name === 'brick' || name === 'slate'
    if (masonry) v = .35*v + .65*noise(Math.floor(col/16), row, 16)
    color.lerpColors(low, high, v)
    if (masonry && (y%8 === 0 || col%16 === 0)) {
      if (name === 'brick') color.lerp(mortar, .63)
      else color.multiplyScalar(.32)
    }
    color.convertLinearToSRGB()
    pixels.data.set([255*color.r, 255*color.g, 255*color.b, 255], 4*(y*size+x))
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

/** @returns {T.CanvasTexture} */
export function surface(name, repeat = [1, 1]) {
  if (!cache.has(name)) cache.set(name, tile(name))
  const key = name + repeat
  if (!cache.has(key)) {
    const map = cache.get(name).clone()
    map.repeat.set(...repeat)
    cache.set(key, map)
  }
  return cache.get(key)
}

export function skin(name, repeat, extra) {
  return new T.MeshStandardMaterial({ map: surface(name, repeat), roughness: /metal/i.test(name) ? .46 : .93, ...extra })
}
