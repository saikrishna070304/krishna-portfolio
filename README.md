# Krishna Modukuri · Portfolio

[**Open the live portfolio**](https://saikrishna070304.github.io/krishna-portfolio/) · [Featured projects](https://saikrishna070304.github.io/krishna-portfolio/#featured) · [Experience](https://saikrishna070304.github.io/krishna-portfolio/#experience) · [Résumé](https://saikrishna070304.github.io/krishna-portfolio/Krishna-Resume.pdf)

[![Krishna Modukuri, Salesforce Certified Agentforce Specialist and Associate Analyst at Hitachi Digital](public/evidence/krishna-card.jpg)](https://saikrishna070304.github.io/krishna-portfolio/)

I built this single-page portfolio to show how I work with Salesforce, enterprise data quality and generative AI. Each headline result links to its supporting work, dataset checks or credential. Visitors can explore the three featured projects, compare seven case studies and download a summary for a specific role.

## How it works

- **Portrait animation** — The browser follows scroll position through 240 frames in either direction. It decodes small groups ahead of the current frame, with a still-image fallback and support for reduced motion.
- **Adaptive glass** — Each panel adjusts its tint using brightness samples prepared from the portrait. The original face stays sharp.
- **Recruiter tools** — Search, comparison, role summaries and PDF exports run in the browser. Job descriptions stay on the device. The interactive project demonstrations use sample data.

## Run locally

Use Node.js 22.12+ or 24 with npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the media, skill references and job-matching examples, then produce a static build, run the following commands.

```sh
npm test
npm run build
npm run preview
```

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
| `src/glass.js`, `src/contrast.js` | Panel transparency and brightness data |
| `src/Evidence.jsx`, `src/Architecture.jsx` | Case studies, evidence and diagrams |
| `public/frames/`, `public/motion/` | Complete optimized portrait sequence |
| `public/evidence/` | Live project screenshots, certificate and social card |
| `public/LICENSES.txt` | Third-party font and runtime notices |
