export const brand = {
  name: 'Northline Build Co.',
  shortName: 'Northline',
  email: "hello@example.com",
  palette: {
    dusk: '#182630',
    asphalt: '#283944',
    accent: '#ffd128',
    fiber: '#c2d6e1',
    concrete: '#eff4f6',
    soil: '#55616a',
    grass: "#91ac48", moss: "#4b762c", leaf: "#a8bd37", pine: "#235831",
    gravel: "#d7bd91", earth: "#804a2b", edge: "#af9369", wood: "#966139",
    brick: "#bc4830", mortar: "#e4b987", slate: "#354355", metal: "#9ba5a7",
    paintedMetal: "#ffb609", blue: "#1463be", glass: "#315364", rubber: "#151a1e",
    water: "#257d81", ripple: "#8acabb", table: "#d7b68a", orange: "#f26b1d",
    sun: "#ffe2b8", sky: "#b3d3ef", ground: "#b89b72", shadow: "#54341f",
    denim: "#3b566e", pants: "#49535a", vest: "#c9f23a", glove: "#e4ad51",
    skinA: "#ad6745", skinB: "#f1b884", skinC: "#804327", skinD: "#cd855d",
  },
  fonts: { display: 'Barlow Condensed', body: 'Archivo' },
}

export function wordmarkParts({ name, shortName }) {
  if (!name.startsWith(shortName + ' ')) return [name, '']
  return [shortName, name.slice(shortName.length + 1).replace(' ', '\n')]
}
