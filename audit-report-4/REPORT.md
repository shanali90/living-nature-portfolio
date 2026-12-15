# Audit report 4

Current screenshots and Lighthouse captures from the production Vite build at the requested viewports. The full-page captures were visually inspected; in particular, the mobile capture shows empty space where Recent Works cards should be at full-page capture time because reveal-on-scroll cards were outside the active viewport. This remains an open visual issue.

| Step | Result | Evidence |
|---|---|---|
| 0 Backup | Complete; repo public and pushes work. README hero saved. | [hero](../docs/hero.png) |
| 1 Clean plate | Numeric sharpness checks passed; visual crop review incomplete. | Existing crops are in ignored audit-report-3. |
| 2 Hand edges | Edge-luminance thresholds passed; top contour crop proof incomplete. | Existing hand composites in audit-report-3. |
| 3 Butterflies | Open: deterministic flight paths remain; no state machine/scroll perches or transition log. | Not proven. |
| 4 Meadow liveness | Sway map generated and shader gust/flower motion present. Regional frame diffs, seed/dust/shockwave coverage open. | `public/assets/meadow-sway-map.png` |
| 5 Hand placement | Existing responsive placement remains; crest and non-overlap positions not measured. | Viewport captures below. |
| 6 Finger animation | Skinned meshes exist (1,441 triangles each desktop); idle logs and crack-free 300% proof open. | Mesh JSON under `public/assets/`. |
| 7 GitHub Projects | Section, nav/footer, all 15 public non-fork repos, cache fallback and links implemented. Custom thumbnails/overrides and perches open. | Mobile full-page screenshot. |
| 8 Performance | Existing deferred/shared WebGL path verified by code. Targets missed. Fonts remain external. | Lighthouse scores: 390=26, 768=25, 1440=31; LCP ~18.4–18.6s; TBT 2.8–13.13s. |
| 9 Verification | Full-page Playwright screenshots and Lighthouse JSON saved; no 120s butterfly log, frame-diff report or joint-angle log. | [desktop](desktop-full.png), [tablet](tablet-full.png), [mobile](mobile-full.png) |

## Lighthouse results

| Viewport | Performance | LCP | TBT |
|---|---:|---:|---:|
| 390 × 844 | 26 | 18.6 s | 2,800 ms |
| 768 × 1024 | 25 | 18.6 s | 4,250 ms |
| 1440 × 900 | 31 | 18.4 s | 13,130 ms |

Full JSON reports: `lighthouse-390.json`, `lighthouse-768.json`, and `lighthouse-1440.json`.
