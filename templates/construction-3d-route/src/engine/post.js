import { HalfFloatType, NoToneMapping, Vector2 } from 'three'
import { EffectComposer, EffectPass, RenderPass,
  ToneMappingEffect, ToneMappingMode } from 'postprocessing'
// The package barrel statically imports N8AO, which adds its blue noise to the phone bundle.
import { TiltShiftEffect } from '../../node_modules/@react-three/postprocessing/src/effects/TiltShift2.tsx'

export async function prepare(phone, boardLens) {
  const effects = phone ? null : await import('./desktop.js')
  return (gl, scene, camera) => {
    const original = gl.toneMapping
    const autoClear = gl.autoClear
    gl.toneMapping = NoToneMapping
    const composer = new EffectComposer(gl, { multisampling: 0, frameBufferType: HalfFloatType })
    composer.addPass(new RenderPass(scene, camera))
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })
    function lens(vertical) {
      if (boardLens) return boardLens(phone, vertical)
      const direction = vertical ? [0, 1] : [1, phone ? 1 : 0]
      return new TiltShiftEffect({
        direction, start: [0, .5], end: [1, .5], samples: phone ? 7 : 12, blur: phone ? .16 : .19,
      })
    }
    const first = lens(false)
    const second = phone ? null : lens(true)
    if (phone) composer.addPass(new EffectPass(camera, first, tone))
    else effects.desktop(composer, scene, camera, first, second, tone, !!boardLens)
    const lenses = boardLens ? [] : phone ? [first] : [first, second]
    const size = new Vector2()
    let width, height
    return {
      draw(center = .5) {
        gl.getSize(size)
        if (size.x !== width || size.y !== height) {
          width = size.x
          height = size.y
          composer.setSize(width, height, false)
          for (const lens of lenses) lens.taper = .56 * height / Math.hypot(width, height)
        }
        for (const lens of lenses) lens.start[1] = lens.end[1] = center
        composer.render()
      },
      economize() {
        if (phone && !boardLens) first.samples = 4
      },
      dispose() {
        composer.dispose()
        gl.autoClear = autoClear
        gl.toneMapping = original
      },
    }
  }
}
