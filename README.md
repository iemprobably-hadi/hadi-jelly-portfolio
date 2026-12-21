# Muhammad Hadi

[Portfolio](https://hadi-jelly-portfolio.vercel.app/) · [Pulse Jump](https://hadi-jelly-portfolio.vercel.app/#jump) · [Forma](https://forma-hadi.vercel.app/) · [GitHub](https://github.com/iemprobably-hadi)

I’m a software engineering student at FAST-NUCES in Pakistan. I like building things you can get a feel for in a few seconds. On my portfolio, try pulling the purple character sideways.

![Portfolio home with the purple jelly character](screenshots/home.webp)

## How it works

- **The character** follows the page as you scroll. Tap to switch roles, or drag far enough to split it into Ada, Bit and Pip. The [motion code](src/scene/actor.js) handles the pull and release. A [shader](src/scene/surface.js) draws the reflections.
- **Pulse Jump** runs the physics at 120 steps per second, independently of the display refresh rate. Tap or hold to jump. Escape freezes the run. [Game source](src/game.js)
- **Forma** started with a simple question. Why upload a private document just to reorder its pages? The [standalone project](https://github.com/iemprobably-hadi/forma) has a browser edition and a local Python service.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Run `npm run check` for type checks, lint and unit tests. For browser tests, run `npx playwright install chromium`, `npm run build` and `npm run test:browser`.

Built with Vite, TypeScript, Three.js, React Spring and Web Audio. [Music credits](CREDITS.md)
