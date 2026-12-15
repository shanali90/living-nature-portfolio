# Final audit — 2026-12-15

## Viewports and Lighthouse

| Viewport | Performance | LCP | TBT | Result |
| --- | ---: | ---: | ---: | --- |
| 1440 × 900 | 79 | 919 ms | 446 ms | Desktop TBT is 46 ms over the mobile target. |
| 768 × 1024 | 89 | 2,411 ms | 340 ms | Pass |
| 390 × 844 | 95 | 2,738 ms | 6 ms | Pass |

The mobile targets (performance ≥75, LCP <3 s, TBT <400 ms) pass at 390 × 844. The tablet Lighthouse run also passes all three. Lighthouse scores vary between runs under local CPU load; these are the final production-preview reports in this folder.

## Visual and runtime checks

- Full-page screenshots: `final-1440x900.jpg`, `final-768x1024.jpg`, `final-390x844.jpg`. The 1440 × 900 hero is also in `hero-1440x900.jpg`; the full-resolution hero is saved at `../docs/hero.png`.
- Each viewport rendered one WebGL canvas, both headline lines with exactly one active font layer, the expected butterfly count (6 desktop/tablet, 3 mobile), and no browser errors. At capture time, the WebGL hand mesh had replaced the static hand fallback.
- Final state samples: `final-visual-logs.json`. The 120-second desktop butterfly audit is in `butterflies-desktop-log.json`: 390 transitions, 786 position samples, 6 visible, no errors. Mobile audit: `butterflies-mobile-log.json`.
- Twenty-second finger audit: `finger-joint-log.json` and `finger-joint-ranges.json` (109 samples). Human index joint ranges were 8.22°, 10.08°, 8.66°; robot index ranges were 7.72°, 7.31°, 7.32°.
- Meadow frame comparison at 2.4 seconds: `meadow-frame-diff.json`; 39.51% changed pixels desktop and 33.17% mobile at threshold 10. Paired images are `meadow-{desktop,mobile}-{t0,t2}.jpg`.
- 300% inspection crops: `hand-edge-human-300pct.jpg`, `hand-edge-robot-300pct.jpg`, `red-flower-patch-300pct.jpg`. The forearm contour is smooth in the sampled region; a tiny dark hair along the source forearm edge is retained as natural source detail. The robot crop shows no stray pixels. The flower patch shows no visible distortion from inpainting.

## Lighthouse files

- `lighthouse-1440x900-final.json`
- `lighthouse-768x1024-final.json`
- `lighthouse-390x844-final.json`

## Assumptions and remaining inputs

- Mobile WebGL starts after the initial idle period plus 6 seconds at widths up to 1024px. Static hands remain visible during that handoff; CSS clouds, butterflies and ambient seeds continue moving. This delayed handoff was retained to keep mobile blocking time low.
- Flower sway is shader-based over the source meadow image rather than independent DOM flower meshes. The three-speed cloud movement, shadowing, gust wave and tap response remain active.
- Project art, additional live demo URLs, resume, email and LinkedIn were not present in the workspace, so no missing project/contact information was invented. Wheat Disease Project and SaveIt descriptions still need owner review. See README for the display-name note.

## Verification

`npm run build`, `npx tsc --noEmit` and all 11 Playwright checks passed after the final runtime changes.

The WebGL handoff proof is in `webgl-handoff-static.jpg`, `webgl-handoff-active.jpg`, and `webgl-handoff.json`.
