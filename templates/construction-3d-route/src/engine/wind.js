import * as T from 'three'

let seed = 737
const strengths = Array.from({ length: 32 }, () => {
  seed = seed * 16807 % 2147483647
  return .76 + .52 * seed / 2147483647
})

// Delay the gust by a quarter second per metre so captures can seek in either direction.
/** @returns {number} Breeze and gust strength along the board's positive X axis. */
export function windAt(x, z, t) {
  const local = t - .25 * x - .06 * z
  const n = Math.floor(local / 5.5 + .5)
  const strength = strengths[T.MathUtils.euclideanModulo(n, strengths.length)]
  const band = 1 - T.MathUtils.smoothstep(Math.abs(local - n * 5.5), 0, .75)
  return .15 + .06 * Math.sin(2.3 * local + z) + strength * band
}

export const windGLSL = /* glsl */ `
  const float strengths[32] = float[32](${strengths.join(', ')});
  float windAt(float x, float z, float t) {
    float localTime = t - .25 * x - .06 * z;
    float n = floor(localTime / 5.5 + .5);
    float band = 1. - smoothstep(0., .75, abs(localTime - n * 5.5));
    return .15 + .06 * sin(2.3 * localTime + z) + strengths[int(mod(n, 32.))] * band;
  }
`

export function bend(mesh, clock, grass) {
  function compile(shader) {
    shader.uniforms.windTime = clock
    shader.vertexShader = windGLSL + 'uniform float windTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      vec3 base = instanceMatrix[3].xyz;
      mat3 basis = mat3(instanceMatrix);
      float h = max(0., base.y + (basis * transformed).y);
      float force = windAt(modelMatrix[3].x + base.x, base.z, windTime);
      float flutter = sin(9. * windTime - 3. * base.x + base.z + h);
      float bendX = h * h * ${grass ? '3.8' : '.105'} * (force + .055 * flutter);
      transformed += inverse(basis) * vec3(bendX, 0., 0.);
    `)
  }
  mesh.material.onBeforeCompile = compile
  mesh.material.customProgramCacheKey = () => grass ? 'tufts' : 'trees'
  if (mesh.castShadow) {
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
    depth.onBeforeCompile = compile
    depth.customProgramCacheKey = mesh.material.customProgramCacheKey
    mesh.customDepthMaterial = depth
  }
}
