# Templates

Starters the society builds from (the website and studio playbooks in `guilds/` point here). Copy one into your project folder,
then follow its README. Each has screenshots at 1440 and 390 wide in `shots/`.

| Template | What it is | Stack | Start | Licence | Shot |
|---|---|---|---|---|---|
| bakery-landing | one-page local business site (fictional bakery "Crumb") | static HTML/CSS | `npx serve .` | ours, free to use; fonts OFL | [1440](bakery-landing/shots/1440.jpg) |
| restaurant-onepage | one-page restaurant site (fictional pizzeria) | static HTML/CSS | `npx serve .` | ours, free to use; fonts OFL | [1440](restaurant-onepage/shots/1440.jpg) |
| construction-3d-route | a live tilt-shift miniature world for a site-work company (fictional "Northline Build Co."): a riverside water-main job with crew, an excavator and a pipe lorry; the camera moves as you scroll | Vite, React, three.js / R3F, postprocessing | `npm i && npm run dev` | ours, free to use; worker models CC0 (Quaternius); fonts OFL; libraries MIT | [1440](construction-3d-route/shots/1440.jpg) |
| portfolio-coverflow-3d | studio portfolio with a 3D coverflow deck and WebGL background | Next.js, R3F | `npm i && npm run dev` | ours, free to use | [1440](portfolio-coverflow-3d/shots/1440.jpg) |
| threejs-dashboard-bg | service-status dashboard ("Pulseboard"): big uptime number, 90-day status strip, incident timeline, services with sparklines; animated three.js background | static, three.js (CDN) | `npx serve .` | ours, free to use; three.js MIT | [1440](threejs-dashboard-bg/shots/1440.jpg) |
| papercraft-diorama | pop-up-book papercraft world you can walk through | static, three.js (CDN) | `npx serve .` | MIT (xikhar, papercraft); keep its LICENSE | [1440](papercraft-diorama/shots/1440.jpg) |

All names, addresses and numbers are made up (phones use 555-01xx). `society repair` keeps the npm templates' locked
packages up to date through its build check.
