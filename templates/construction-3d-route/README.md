# Northline Build Co.

A one-page starter with a live miniature of a riverside water-main replacement. The HTML and CSS load first. React Three Fiber and three.js load after the first paint. Scrolling brings the excavator, pipe lorry and pump house into view. Reduced motion keeps the overview still.

## Run locally

```sh
npm i && npm run dev
```

Use `npm run build` for production and `npm run preview` to inspect it. The predev and prebuild scripts regenerate `public/brand.json`.

## Change first

Edit `src/brand.js` for the company name, email, fonts and colours. Edit `src/Sections.jsx` for the headline, navigation, service copy and calls to action. Update the title and description in `index.html` when rebranding.

## Five technique parts

- `src/engine/post.js` and `desktop.js` apply tilt-shift, with N8AO, grain and SMAA on desktop.
- `src/engine/light.js` sets a warm sun and hemisphere fill. Phones use blob shadows in place of PCF maps.
- `src/engine/wind.js` bends instanced foliage and reeds with travelling gusts.
- `src/look/worker.js` and `crew.js` animate seven crew members with the local Quaternius rigs.
- `src/look/textures.js` builds small, repeatable canvas textures from value noise and colour ramps.

## Licences

Our template code is free to use. Worker models are CC0 by Quaternius. Keep `public/models/CREDITS.md`. Archivo and Barlow Condensed use the SIL Open Font License. Three.js, React Three Fiber and `@react-three/postprocessing` use MIT. The underlying `postprocessing` package uses Zlib and `n8ao` uses ISC.
