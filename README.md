# Working Proof

Working Proof is Aaditya Srivastava’s software engineering portfolio. Each featured case pairs a technical decision with an interactive example, a personal contribution and supporting evidence.

[Visit the live portfolio](https://aadityas.is-a.dev/)

![Desktop homepage with the interactive lettering and the Allotiq project selector](docs/screenshots/desktop-home.png)

[View the mobile homepage](docs/screenshots/mobile-home.png) · [View an Allotiq application capture](public/media/allotiq/application-640.webp) · [Download the public résumé](public/aaditya-srivastava-resume.pdf)

## Featured work

| Case study | Interactive example |
| --- | --- |
| [Allotiq](src/studies/allotiq) | Compare three room-allocation solvers on a pinned fixture. |
| [ContextOS](src/content/additionalProjects.ts) | Trace authorization, concurrent edits, undo and replica reads in the Docs++ architecture. |
| [Echo](src/studies/echo) | Follow sample campus feedback through redaction, moderation and prioritization. |
| [LegalEase](src/studies/legalease) | Inspect sample clauses and their source quotations across PDF and OCR modes. |

The homepage opens with an optional full-screen introduction and a lettering control that responds to keyboard, mouse and touch. It includes light and dark themes, reduced-motion support, a filterable three-project archive, and résumé and contact links. Direct case links and core study readings work with JavaScript disabled.

## Architecture

- React and TypeScript render the homepage and case templates. The typed catalog in `src/content/` drives project lists, navigation and prerendered case routes.
- Vite builds the browser bundle and a build-time React entry. The prerender script writes the homepage, seven case pages and a dedicated 404 to `dist/`. React hydrates the static markup in the browser and loads detailed study modules on demand.
- CSS, SVG, Lucide icons and locally hosted Gloock, DM Sans and IBM Plex Mono provide typography, diagrams and motion. The portfolio demonstrations use local fixtures. Hosting requires neither a server process nor API keys.

## Run locally

Use Node.js 22.x and npm.

```bash
npm ci
npm run dev
```

Use the URL Vite prints. To check the static production output locally, run:

```bash
npm run build
npm run preview -- --port 4183 --strictPort
```

## Verification

```bash
npx playwright install chromium firefox webkit
npm run lint
npm run typecheck
npm test
```

For the production browser suite, keep the preview running on port 4183. Run `PORTFOLIO_TEST_URL=http://127.0.0.1:4183 npm test` in a POSIX shell, or run `$env:PORTFOLIO_TEST_URL='http://127.0.0.1:4183'; npm test` in PowerShell.

The approved audit recorded 52 development passes and 56 production passes, with six and two configured skips respectively. It included axe checks in both themes, keyboard and touch interactions, and desktop plus mobile browser emulation. Local Lighthouse 13.6 recorded a mobile median performance score of 99 and desktop 100. These are lab results.

## Hosting

The Vercel settings use the Vite preset, Node.js 22.x, `npm ci`, `npm run build` and `dist`. Case routes use trailing slashes and static directory indexes. Hashed assets are cached for one year. Vercel builds use `https://aadityas.is-a.dev` for canonical URLs, social previews and the production sitemap. Set an HTTPS `SITE_ORIGIN` to override it for another deployment. A personal portfolio can use Vercel Hobby within the plan’s applicable usage limits.
