# Living Nature Portfolio

An AI and machine-learning portfolio for internship applications, using a nature-inspired visual theme to present computer-vision, NLP and intelligent-agent projects. TODO: confirm exact public display name; GitHub currently displays “Shan”.

## Features

- Responsive AI project catalog with in-page project details
- Interactive meadow and WebGL scene
- Project data generated from public GitHub repositories
- Underground scroll scene

## Technology

React, TypeScript, Vite, WebGL2.

## Run locally

```sh
npm install
npm run dev
npm run build
```

## Project layout

- `src/` app, content config, generated repository data and components
- `public/assets/` runtime images and scene data
- `scripts/` repository data fetch, asset utilities and audit captures
- `docs/` screenshots and documentation
- `my-assets/` local originals; excluded from Git

## Hero

![Portfolio hero](docs/hero.png)

## Responsive screenshots

- [Desktop, 1440 × 900](audit-report-5/desktop-full.png)
- [Tablet, 768 × 1024](audit-report-5/tablet-full.png)
- [Mobile, 390 × 844](audit-report-5/mobile-full.png)
- [Desktop featured-card crop at 2×](audit-report-5/featured-card-desktop.png)
- [Mobile featured-card crop at 2×](audit-report-5/featured-card-mobile.png)

Project artwork and walkthrough media are not included yet; cards use neutral fallback artwork until project images are supplied. ResumeIQ is the only project with a configured live demo link.
