# Muhammad Hadi • Portfolio

[Live site](https://hadi-jelly-portfolio.vercel.app/) · [Pulse Jump](https://hadi-jelly-portfolio.vercel.app/#jump) · [Forma](https://hadi-jelly-portfolio.vercel.app/#forma) · [Music credits](CREDITS.md)

![Home](screenshots/home.webp)

Vite, TypeScript, Three.js, React Spring and Web Audio. No environment variables are required.

## Run locally

Use Node.js 22.12+ with npm. Run `npm ci` and `npm run dev`. For a production preview run `npm run build`, then `npm run preview`. Use the Vite preset on Vercel with output directory `dist`.

Both tracks are included. The first dev or build command downloads the ambient loop from the live site if public/pad.mp3 is missing. For an offline copy extract Ambient.zip alongside MyPortfolio.zip. Commit the populated public directory to keep a fork self-contained.

## Explore

* Tap the hero to change roles. Pull away from its center to split it. Release to rejoin.
* Audio unlocks after interaction. For Pulse Jump, tap, hold, press Space or ↑. Escape freezes the run. Tap to resume.
* The browser edition of Forma runs inside Selected work. Download the separate Forma project for local Office, OCR and media conversions. To synchronize a sibling checkout run `node sync-forma.mjs ../Forma/index.html`.
* Edit src/data/portfolio.js for links, projects and profile. Update public/status.json for the progress card. The portrait is public/hadi.webp.

## Verification

Run `npm run check`, `npm run build`, `npx playwright install chromium` and `npm run test:browser`. The suite uses 390, 768 and 1366 CSS pixels. Real phone frame rates require separate hardware checks.

![Drag interaction](screenshots/split.webp)

![Portrait and buddy](screenshots/portrait.webp)
