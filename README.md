# Krishna Modukuri · Portfolio

[**Open the live portfolio**](https://krishna-modukuri.krishnasssss-2400.chatgpt.site/) · [Featured projects](https://krishna-modukuri.krishnasssss-2400.chatgpt.site/#featured) · [Experience](https://krishna-modukuri.krishnasssss-2400.chatgpt.site/#experience) · [Résumé](https://krishna-modukuri.krishnasssss-2400.chatgpt.site/Krishna-Resume.pdf)

[![Krishna Modukuri, Salesforce Certified Agentforce Specialist and Associate Analyst at Hitachi Digital](public/evidence/krishna-card.jpg)](https://krishna-modukuri.krishnasssss-2400.chatgpt.site/)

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

The public site serves a self-contained static release. It requires no GitHub API, GitHub Pages, external database or credentials. The repository contains the complete React source and the optimized media used in production. It can be cloned and built without another repository.

To publish another copy, serve the contents of `dist/` over HTTPS. Preserve the folder structure and serve `.bin` as binary files. HTTPS enables the accelerated animation on compatible browsers. A new permanent address should also be reflected in the canonical, preview and structured data URLs in `index.html`.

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
