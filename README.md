# Muhammad Hadi — Interactive Jelly Portfolio

[Portfolio](https://hadi-jelly-portfolio.vercel.app/) · [Pulse Jump](https://hadi-jelly-portfolio.vercel.app/#jump) · [Forma](https://forma-hadi.vercel.app/) · [GitHub](https://github.com/iemprobably-hadi)

I’m a software engineering student at FAST-NUCES in Pakistan. I like building things you can get a feel for in a few seconds. On my portfolio, try pulling the purple character sideways.

![Portfolio home with the purple jelly character](screenshots/home.webp)

## About this portfolio

I’m Muhammad Hadi. I built this site to let visitors try three things I care about in software.

- **How something feels.** Pull the character a little and let go. Then try a longer drag. The same gesture can stretch a surface or turn one character into three.
- **How something plays.** In [Pulse Jump](https://hadi-jelly-portfolio.vercel.app/#jump), compare a quick tap with a sustained press. The timing of the input changes the jump.
- **How something helps.** [Forma](https://github.com/iemprobably-hadi/forma#about-forma) is my file studio. Its starting point was a student’s everyday problem of getting lecture material into a useful format without sending the whole document away.

## What changed after the first build

The portfolio and game share a rendering budget. A detailed jelly surface is worth drawing while someone interacts with it, but that work competes with the game during a run. I added [adaptive jelly resolution and game-time rendering changes](https://github.com/iemprobably-hadi/hadi-jelly-portfolio/commit/ccb42a2). I then added an [opt-in frame test](https://github.com/iemprobably-hadi/hadi-jelly-portfolio/commit/93c0773) to compare the hero and the game separately. A smooth opening screen alone tells me very little about how a jump will feel.

## Design philosophy

I wanted a portfolio that demonstrates engineering through interaction rather than relying exclusively on static project cards. The visual direction is jellimorphism: soft, elastic surfaces and playful movement balanced against professional typography, readable content and clear navigation.

The interactive character, playable game and standalone Forma utility represent three complementary interests: visual computing, interactive systems and practical software engineering.

## How it works

- **The character** follows the page as you scroll. Tap to switch roles, or drag far enough to split it into Ada, Bit and Pip. The [motion code](src/scene/actor.js) handles the pull and release. A [shader](src/scene/surface.js) draws the reflections.
- **Pulse Jump** runs the physics at 120 steps per second, independently of the display refresh rate. Tap or hold to jump. Escape freezes the run. [Game source](src/game.js)
- **[Forma](https://forma-hadi.vercel.app/)** brings 29 tools into one workspace. A PDF can become a set of slides, editable notes or individual images. I separated in-browser work from conversions that need native software, then built tests that open the exported files and check what survived. [Read the engineering story](https://github.com/iemprobably-hadi/forma#how-i-built-it).

## Engineering challenges and trade-offs

- **Expressive motion without sacrificing usability:** the character needs to respond to dragging, tapping and scrolling while leaving the portfolio content accessible. The motion implementation separates interaction behavior from surface rendering.
- **Realistic jelly appearance:** the custom surface shader supplies reflections while the motion system controls the character's deformation and release.
- **Consistent game physics:** display refresh rates vary between devices. Pulse Jump uses a fixed 120 Hz simulation step so the physics are not directly tied to rendering frequency.
- **Multiple experiences in one portfolio:** the character and game are distinct interactive systems, while Forma is maintained as a standalone application with its own deployment and processing architecture.
- **Build reliability and maintainability:** TypeScript checks, ESLint, unit tests and Playwright browser tests provide separate validation layers. The music preparation script runs before development and production builds.
- **Accessibility and performance:** animation-heavy interfaces must be evaluated for keyboard navigation, reduced-motion preferences, small screens and lower-powered devices. These are ongoing quality considerations rather than claims of universal compatibility.

## Technology stack

| Layer | Technology |
|---|---|
| Build and development | Vite, Node.js |
| Application | TypeScript, React |
| 3D rendering | Three.js, custom shaders |
| Animation | React Spring |
| Audio | Web Audio |
| Typography | Fredoka, DM Sans |
| Quality checks | ESLint, TypeScript, Node test runner, Playwright, axe-core |
| Hosting | Vercel |

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Run `npm run check` for type checks, lint and unit tests. For browser tests, run `npx playwright install chromium`, `npm run build` and `npm run test:browser`.

Built with Vite, TypeScript, Three.js, React Spring and Web Audio. [Music credits](CREDITS.md)

## Production and testing

The public portfolio is hosted on Vercel. Use the local checks above before releasing changes, and verify character interactions, game controls, navigation, responsive layouts and external project links in a real browser. The existence of a test suite does not imply that every device or browser has been validated.

## Ownership and attribution

This is my personal portfolio and project showcase. Product direction, design decisions and project ownership belong to **Muhammad Hadi** ([iemprobably-hadi](https://github.com/iemprobably-hadi)). Third-party libraries, fonts and music retain their respective licenses and credits; see [CREDITS.md](CREDITS.md) for music attribution.
