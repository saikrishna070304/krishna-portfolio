# Krishna Modukuri · Portfolio

[**Open the live portfolio**](https://saikrishna070304.github.io/krishna-portfolio/) · [Featured projects](https://saikrishna070304.github.io/krishna-portfolio/#featured) · [Experience](https://saikrishna070304.github.io/krishna-portfolio/#experience) · [Résumé](https://saikrishna070304.github.io/krishna-portfolio/Krishna-Resume.pdf)

[![Krishna Modukuri, Salesforce Certified Agentforce Specialist and Associate Analyst at Hitachi Digital](public/evidence/krishna-card.jpg)](https://saikrishna070304.github.io/krishna-portfolio/)

My portfolio focuses on Salesforce automation and reporting. Visitors can try a scholarship approval workflow, explore a regional sales dashboard and test a simulated Project-R command. The project directory links directly to the store, Meal Finder, Digital Resume and Krishna Atelier, with a GitHub link for each. The About section and Recruiter view offer separate Salesforce, data and AI summaries.

## How it works

- **Portrait animation** — Slow scrolling blends neighboring frames. As scroll speed increases, the renderer shortens the easing time to zero and prioritizes frames in the direction of travel. Phones load a 960 × 1080 WebP poster first, then prepare the first motion segment after a short delay or on scroll. Reduced motion, data saver and 2G connections start with a still portrait. The menu can resume playback.
- **Transparent panels** — Text shadows adapt to the brightness of the portrait behind each panel. A thin outline and heavier body type help keep words legible. The portrait retains its original brightness, including in reading mode, which pauses motion and strengthens text shadows.
- **Recruiter tools** — Search, comparison, role summaries and PDF exports run in the browser. Job descriptions stay on the device. The interactive project demonstrations use sample data.

## Professional recommendations

The testimonials section, search result and menu link stay hidden until `testimonials` in `src/profile.js` has an entry. For each approved recommendation, include the exact `quote`, the author’s `name`, `role` and `company`. Add `source` if the author has a public HTTPS link to the original recommendation.

## Run locally

Use Node.js 22.12+ or 24 with npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the media, navigation, project links, demos, skill references and job matching, then produce a static build, run the following commands.

```sh
npm test
npm run build
npm run preview
```

## Frame review

With the dev server running, open `/frame-review.html` on the local site. Keep the tab visible until both reports finish. The page checks 240 scroll positions at 1440 × 900 and 390 × 844, samples the portrait pixels, checks for overflow and panel fills, then scrolls down and back over 12 seconds and repeats the trip in 3 seconds. The controls let you inspect individual sections again.

The reported gap measures changes of source frame number, excluding intermediate blends. Both previews run on the same browser and hardware. Use a phone for device-specific timing. The review page is separate from the production build.

## Deployment

The portfolio is self-contained. This repository includes the React source and all optimized media. It runs without a backend, API credentials or a second repository.

### GitHub Pages

Run `npm run build:pages` to generate `dist-pages/` with relative asset paths and the GitHub Pages address in the canonical link, social previews and structured data. Publish the contents of that folder, including `.nojekyll`, to the root of the `gh-pages` branch. Changes to `main` alone do not update the live site.

### Independent hosting

Run `npm run build` and serve the contents of `dist/` over HTTPS. Preserve the folder structure and serve `.bin` as binary files. HTTPS enables accelerated animation on compatible browsers. If the permanent address changes, update the canonical, preview and structured data URLs in `index.html`.

## Project files

| Path | Contents |
| --- | --- |
| `src/profile.js` | Career history, projects, skills and credentials |
| `src/renderer.js`, `src/track.js` | Scroll rendering, decoding and prefetch |
| `src/v7.css`, `src/portfolio.css` | Transparent panels and responsive layouts |
| `src/Evidence.jsx`, `src/Architecture.jsx` | Case studies, evidence and diagrams |
| `public/frames/`, `public/motion/` | Complete optimized portrait sequence |
| `public/evidence/` | Live project screenshots, certificate and social card |
| `public/LICENSES.txt` | Third-party font and runtime notices |
