import { brand } from '../brand.js'
import { Color } from 'three'
import { N8AOPostPass } from 'n8ao'
import { BlendFunction, EffectPass, NoiseEffect, SMAAEffect } from 'postprocessing'

export function desktop(composer, scene, camera, horizontal, vertical, tone, board = false) {
  const pass = new N8AOPostPass(scene, camera)
  pass.setQualityMode('Performance')
  Object.assign(pass.configuration, {
    // The board's houses and vehicles are ~2-4 units across: contacts need a wider radius than the route.
    halfRes: true, aoRadius: board ? 1.1 : .32, distanceFalloff: board ? 1.4 : .7, intensity: board ? 2.8 : 1.8,
    gammaCorrection: false, color: new Color(brand.palette.shadow),
  })
  const grain = new NoiseEffect({ blendFunction: BlendFunction.SOFT_LIGHT })
  grain.blendMode.opacity.value = .03
  composer.addPass(pass)
  composer.addPass(new EffectPass(camera, horizontal))
  composer.addPass(new EffectPass(camera, vertical, tone, grain))
  composer.addPass(new EffectPass(camera, new SMAAEffect()))
}
