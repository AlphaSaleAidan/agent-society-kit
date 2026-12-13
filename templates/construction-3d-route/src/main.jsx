import { brand } from './brand'
import Sections from './Sections'

for (const [key, value] of Object.entries({ ...brand.palette, ...brand.fonts })) {
  document.documentElement.style.setProperty('--' + key, value)
}
Sections(document.getElementById('root'))
requestAnimationFrame(() => requestAnimationFrame(async () => {
  const { mount } = await import('./Stage')
  mount(document.querySelector('.stage'), document.querySelector('button'))
}))
