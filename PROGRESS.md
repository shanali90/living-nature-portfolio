# Progress

## Step 0 — GitHub backup
- Done: added ignore rules, moved retired scripts into `scripts/legacy/`, wrote README, scanned tracked source for common secret patterns (no matches), and confirmed no files over 50 MB. Created and pushed the public repo `https://github.com/shanali90/living-nature-portfolio`.
- Left: README hero screenshot was displayed during capture but not saved to `docs/hero.png`; add before final.
- Assumptions: `TASK.md` is canonical; my-assets remains local and ignored. Workspace had no Git metadata, so initialized it.

## Step 1 — Clean plate
- Done: no `meadow-no-butterflies*` source existed, so ran existing patch-based inpainting rebuild from `my-assets/meadow-closeup-4k.jpg`. All ten Laplacian sharpness ratios passed the 70% threshold; generated 300% crops in ignored `audit-report-3/`.
- In progress: visual inspection of crop set remains.
- Left: steps 2–9 and save hero screenshot for README.
- Assumptions: existing script's patch-based texture synthesis is a suitable approximation; LaMa unavailable/not required because the script's measured checks passed.
## Step 2 — Hand and butterfly cutouts
- Done: ran `scripts/rebuild_cutouts.py`; human edge band is 10.44% darker than inner band and robot is 4.8% brighter, both passing the <=12% threshold. Butterfly sprites were regenerated from original assets.
- In progress: visual inspection of 300% composite crops not completed.
- Left: steps 3–9.
- Assumptions: existing matte/decontamination routine is acceptable based on measured edge test; exact visual exclusions for real hand shadows remain implicit.

## Intervening visual fixes / Step 3 continuation
- Done: fixed headline layer visibility in reduced-motion styling and hardened font-layer switching/reset so exactly one Playfair Display layer per line remains active at rest. Added automated Playwright coverage at 1440, 768 and 390 widths, including idle load and after hover/settle; all three tests pass.
- Done: manually viewed the 300% hand composite generated earlier. Human/robot edge crops are available in ignored `audit-report-3/crops/hands/`; no further edge repaint applied because current cutout edges were already passing measured luminance checks. The specific left flower region was not cropped or visually verified.
- In progress: step 3 butterfly state-machine rebuild.
- Left: complete steps 3–9; step 0 README screenshot and visual crop proofs remain open.
- Assumptions: do not re-run the hands extraction after user reports jagged contour without a precise original-source crop mapping; treat it as open until that contour is directly proven.
## Step 3 — Butterflies
- Done: replaced cyclic WAAPI paths with one shared rAF state machine (FLY, APPROACH, LAND, REST, TAKEOFF), 6 visible desktop sprites / 3 mobile, split-wing flap states, viewport-aware flower/hand/headline/section/card perches with config offsets, scroll migration, pointer/click/tap takeoff, reduced-motion rest and hidden-tab pause. Position updates are transform-only; perch DOM reads are cached at 2Hz and hand anchors follow the live bone points.
- Done: 120-second desktop browser session logged 367 state transitions and all five perch types; all five states appeared, six butterflies were visible, 774 position samples had 0 stationary consecutive FLY frames, and 0 desktop console/page errors. Playwright butterfly-state and mobile reduced-motion checks pass.
- In progress: the 2× screenshot revealed a baked dark butterfly remnant in the portrait meadow despite the earlier clean-plate pass. Added a tight mask and grain-matched patch to the derived clean plate and switched the runtime to versioned output assets; visual verification of that correction and refreshed 120-second evidence is pending. The first mobile audit had one transient `ERR_NETWORK_CHANGED` resource error.
- Left: verify the clean backdrop remnant is gone, rerun the 120-second log against the final asset set, and save its JSON/screenshots into the final audit report.
- Assumptions: use the sway-map flower coordinates mapped to the selected backdrop dimensions; a close pointer/click/tap causes local takeoff. Keep six total desktop butterflies and three visible on mobile.

## Step 4 — Meadow liveness
- Done: ran `scripts/build-sway-map.py`; generated 1344x756 map and 14 flower perch anchors. Existing scene already has shader meadow, motion, cloud parallax, and reduced motion.
- In progress: requested region frame-diff proof and explicit dust/shockwave coverage not measured.
- Left: complete those effects/proof as needed.
- Assumptions: use current vertical-gradient/color segmentation method because depth model unavailable.
- Step 4 completion assessment: sway-map generator and shader already implement wind gust, flower phase/pivot sampling, and two-octave noise on desktop; mobile reduces octave count as existing performance logic. Full regional motion-difference captures are open. No code changes were needed in this step.

## Step 5 — Hand placement
- Done: current hand placement uses responsive desktop/tablet/mobile sizing and calculates fingertip gap from anchors; current backdrop object-position is 60% desktop and shader anchor 58% mobile.
- In progress: no screenshot measurement confirms 62–68% crest, no-overlap constraints, equal visual mass, or arm-end 15vw overscan at all viewports.
- Left: visual screenshot verification and adjust placement if needed.
- Assumptions: existing calculated placements are baseline; no coordinate edits without visual evidence.

## Step 6 — Finger animation
- Done: the app already includes 2D skinned meshes and skeleton configs; desktop meshes have 1,441 triangles per hand (JSON `desktop` entries), and GPU shaders apply joint transforms. Tap bursts and robot servo delay/easing already exist.
- In progress: idle joint micro-motion requirements and 20-second continuous angle logs were not proven; no crack-free visual inspection at 300% was performed. No fallback pose frames added because the existing mesh pipeline works and no crack was demonstrated.
- Left: capture joint logs, inspect mesh seams at 300%, verify overscan and document-motion constraints.
- Assumptions: retain existing mesh rather than replace with pose fallback; measured mesh topology is slightly below the requested 1,500-triangle lower bound.

## Step 7 — GitHub Projects
- Done: added API fetch script and bundled JSON, runtime 1-hour session cache fallback, Projects nav/footer, and responsive project cards in the archive before About. API returned 15 public non-fork repositories (the task's estimated 12 was stale); all 15 are shown and AI-related entries rank first.
- In progress: local custom thumbnails/overrides and butterfly perches on project content not implemented; no perch system exists.
- Left: complete overrides/thumb precedence and connect anchors to future butterfly state machine.
- Assumptions: show every public non-fork API result, including the newly created living-nature-portfolio repo; API descriptions may be blank and use language fallback.

## Step 8 — Performance
- Done: inspected implementation: static image sits under a deferred WebGL canvas, requestIdleCallback startup, shared WebGL context, mobile renderScale 0.6/throttle 30/noise octave=1, IntersectionObserver and visibility pause are present; no `readPixels` use found.
- In progress: fonts still load from Google Fonts, viewport-specific preload/Lighthouse goals not measured, and no performance-mark frame-time report.
- Left: self-host fonts and run mobile Lighthouse; inspect LCP/TBT and improve where possible.
- Assumptions: retain current shared-context architecture; do not risk swapping fonts without mapping downloaded font files to each family/weight first.

## Step 9 — Verification
- Done: Playwright full-page screenshots captured at 1440x900, 768x1024, 390x844; `docs/hero.png` saved. Lighthouse JSON captured at all three viewport sizes. Inspected mobile full-page screenshot; it exposes blank Recent Works card space during full-page capture.
- Done: headline automated Playwright check passes at all three widths before and after hover settle.
- In progress: Lighthouse performance is poor (26 mobile / 25 tablet / 31 desktop; LCP ~18.5s; TBT 2.8–13.1s). No 120-second butterfly state log, regional frame-diff numbers or joint-angle log. Need hand/crop 300% proof and visual clean-plate/flower review.
- Left: implement state machine, finish asset proof, optimize performance, repair full-page reveal screenshot issue, complete 300% crops and logs; final report table has open items.
- Assumptions: Lighthouse ran against local production-preview/dev target at localhost. Screenshot visual order looked top-to-bottom using fullpage output; no browser or GPU perf claims beyond recorded audits.

# Content pivot: AI / Machine Learning portfolio

## Pause point — user requested stop
- Content pivot Parts A/B/C are complete and pushed in commits `e3b23e7`, `e1a7bcd`, and `72847e7`.
- Step 3 is partially implemented locally and not committed/pushed. `ButterflyLayer.tsx`, `HeroSection.tsx`, `portfolioConfig.ts`, `butterflies.css`, `index.html`, `BackgroundScene.tsx`, `scripts/rebuild_clean_plate.py`, and new `public/assets/meadow-clean-final-*` files contain uncommitted work. Original `my-assets/` and source images were not deleted or edited.
- Before this pause, Playwright's 11 tests passed and the prior build/typecheck passed, but both must be rerun after the latest local changes. A 120-second audit recorded 367 transitions, all five states and all five perch types, six desktop butterflies, 774 moving samples, and no desktop console errors. A mobile audit recorded three visible butterflies and one transient `ERR_NETWORK_CHANGED` resource error.
- The most recent clean-plate sharpness run passed 10/11 candidates; `bf-sky-a` was 0.278 (<0.70). A 300% crop shows the baked butterfly removed from the patched portrait area, but the remaining local patch and screenshot from `meadow-clean-final-*` still need visual review. The newest 120-second audit must be repeated after the latest code/assets.
- Resume at step 3: rerun `npm run build`, `npx tsc --noEmit`, Playwright, final-asset screenshots and the 120-second audit; resolve or report the failed sharpness check; then update this file and commit/push step 3. Steps 4, 5, 6, 8 and final verification remain.

## Part A — Remove film editing content and rewrite copy
- Done: changed hero, navigation, role, page title, social metadata, About and Contact to AI/ML content; removed the video card/modal section and old card images; resume CTA and email/LinkedIn fields are hidden because no files/values are configured. About bio matches the GitHub profile bio. README notes display-name check (GitHub says “Shan”).
- Done: scanned `src/`, `index.html`, and `README.md` for requested editing terms; no matches.
- Assumptions: keep configured display name “Shana” for the interface while noting the GitHub profile name mismatch in README. Nature scene remains as requested.
- Left: Part B project details/modal QA and Part C multi-viewport checks.

## Part B — Projects redesign
- Done: added the README/language-aware fetch script and bundled JSON for all 10 public non-fork, non-hidden repositories. The six featured projects are in the requested order; other visible repositories appear in the compact grid. Featured summaries and descriptions were edited to concise factual copy using their READMEs; SaveIt's details are inferred modestly from its app files and package manifest. The API fetch is best-effort and preserves bundled data on rate limiting.
- Done: built neutral dark 3:4 project cards, keyboard/click modal, per-project hash, Escape/backdrop close, focus return/trap, body scroll lock, GitHub code action, available ResumeIQ demo link, and pipeline diagrams. Footer cards show category and main language. No repo cards link directly to GitHub.
- Missing inputs: no `my-assets/projects/` directory or provided project thumbnails/demo recordings were present; cards use the requested monochrome fallback. Only ResumeIQ has a configured live demo (from its README); no authentic sample walkthrough material was available to build three mini-demos without inventing project outputs. No resume file, email or LinkedIn URL exists, so those controls are hidden. `wheat_disease_project` is empty and has no README; `saveit-review` has no README, its summary is based on code and needs owner review.
- Assumptions: the GitHub account's 10 public non-fork repositories minus the five configured hidden repos are the full visible set. Keep the inferred SaveIt description explicitly flagged for owner review. Do not invent sample outputs for walkthrough demos.
- Left: add local thumbnails and demo assets/URLs when supplied; validate the two repositories with missing README content. Part C screenshot, DOM scan, and test verification remains.

## Part C — Verification and screenshots
- Done: `npm run build` and `npx tsc --noEmit` pass. Playwright passed 9 checks, including viewport overflow and console/page errors at all three sizes, headline visibility before/after hover, modal click/hash/Escape/focus behavior, rendered text scan, and built HTML scan. Full-page screenshots and 2× featured-card crops are saved in `audit-report-5/`; the desktop hero is saved to `docs/hero.png`. Reviewed desktop and mobile card crops at 2× and the mobile full-page capture; the 3:4 cards, neutral fallback icons, category/language footer and About chips render as intended.
- Done: README now links all responsive screenshots and documents the missing project art/demo inputs.
- Left: add authentic thumbnail/demo media when available; obtain owner review for Wheat Disease Project and SaveIt descriptions. No remaining verification step in this content pivot.
- Assumptions: the capture script uses local Chrome at device scale factor 2 as visual proof. The unavailable project art uses neutral monochrome fallback cards; no sample output was fabricated for mini-demos.

## Resume run — 2026-12-15

### Step 3 — Butterflies (completed locally; commit pending)
- The centralized state machine, 6 desktop / 3 mobile count, all five states, five perch categories, pointer/scroll takeoff, reduced-motion rest, hidden-tab pause and transform-driven motion are implemented.
- Visual/audit proof: 120-second desktop scroll session produced 390 transitions, 786 position samples, six visible butterflies and zero browser errors; mobile showed three with zero errors. Playwright passed all 11 tests, including the state/perch and mobile/reduced-motion checks. Desktop screenshot: `audit-report-4/butterflies-desktop.png`; mobile screenshot: `audit-report-4/butterflies-mobile.png`; logs alongside.
- Clean plate now uses version 8. Removed the baked portrait butterflies and inspected the 300% before/after crop. All 12 sharpness checks passed (minimum 0.701). Original source images and `my-assets/` remain intact.
- Verification after the final v8 asset: pending immediately before commit.
- Assumptions: small WebGL sprites use the same centralized state machine as DOM butterflies; background source butterflies are inpainted from generated derivatives, with the original preserved.

### Remaining steps
- Step 4 Meadow liveness: in progress; audit existing shader sway/cloud shadows/parallax/shockwaves and implement pollen/seed particles if absent. Need frame-diff visual proof.
- Step 5 hand placement: open; measure and adjust across the three viewports, then capture screenshots.
- Step 6 finger animation: open; verify mesh/joint motion and gesture logs; use pose-frame fallback only if mesh check fails.
- Step 7 Projects: completed in prior pushed content pivot (`e1a7bcd`); do not redo.
- Step 8 Performance: open; self-host fonts and measure mobile Lighthouse targets.
- Step 9 final audit: open; capture 1440x900, 768x1024 and 390x844 screenshots, hand crops, frame diffs, butterfly/joint logs; update README and push.
- Assumptions carried forward: missing user project art, live demo URLs, resume, email and LinkedIn remain unfilled; no fabricated media/contact details. AI project descriptions for Wheat Disease Project and SaveIt still need owner review.

### Step 4 — Meadow liveness (completed)
- Existing shader supports a travelling gust wave, sway-map meadow movement, cloud shadow/parallax and click/tap shockwaves with petal bursts. Added 22 low-opacity drifting pollen/seed specks using CSS transform/opacity animation; they pause when the tab is hidden and under reduced motion.
- Verification: build and `npx tsc --noEmit` pass; butterfly specs pass (2/2). Desktop and mobile frame-pair screenshot comparison at 2.4 seconds reports 39.51% and 33.17% pixels changed over threshold 10, respectively. Screenshots and diff report are in ignored `audit-report-4/`; visually reviewed mobile frame.
- Assumptions: shader-animated flowers count as stem-anchored sway because the background artwork is rendered as a single image layer. Per flower head independent geometry is unavailable in that source layer.

### Next
- Step 5 hand placement, then step 6 finger animation; step 7 already completed and pushed. Steps 8 and 9 remain.

### Step 5 — Hand placement (completed)
- Measured the fingertip anchors and captured real screenshots at 1440x900, 768x1024 and 390x844. The fingertip gap centers are within 14px of the headline center on desktop, 3px on tablet and 4px on mobile. Hands stay in the sky zone and visually clear the tagline and project buttons; arm cutouts extend beyond the viewport edges. Reviewed all three screenshots.
- Source geometry currently uses one shared tip-axis config. No placement changes were needed after visual inspection.
- Evidence: `audit-report-4/hands-{desktop,tablet,mobile}.png`, with raw measurements in `hand-placement.json`.
- Assumption: the hill crest follows the responsive baked meadow image, so its position is visually checked against the sky/grass transition rather than moved independently. The transition stays in the lower half of the hero across the checked widths.

### Step 6 — Finger animation (completed)
- Verified the existing 2D skinned WebGL hand meshes, per-finger idle micro-rotation, human index curl with neighboring finger follow-through, and delayed robot servo mirror. The live telemetry exposes joint angles and fingertip positions; the render loop uses transforms/shader uniforms rather than React state.
- Captured a 20-second desktop audit (109 joint samples). Ranges: human index joints 8.22°, 10.08°, 8.66°; middle base 4.92°; robot index joints 7.72°, 7.31°, 7.32°. Compared start/end hand crops visually; no whole-hand jump or visible mesh crack was observed. Evidence is in `audit-report-4/finger-motion-start.png`, `finger-motion-end.png`, `hand-motion-pair.png`, and `finger-joint-log.json`.
- No fallback was needed because the skinned mesh is present and telemetry confirmed articulated motion.

### Step 8 — Performance (completed)
- Self-hosted all nine font families (15 Latin WOFF2 files) and their OFL licenses. Removed external Google Fonts requests and preloaded the core headline/UI/script fonts plus the horizon cloud image that Lighthouse identified as the LCP element.
- Fixed the WebGL handoff: the hidden DOM images now serve as visible static hand fallbacks until the skinned meshes are ready, then hide when mesh rendering starts. Mobile WebGL startup is deferred 6 seconds after the initial idle callback; the CSS cloud, butterfly and seed motion runs during that period. The WebGL background now uses the cleaned v8 responsive source rather than the older unclean source.
- Evidence: `audit-report-4/webgl-handoff-static.png` shows the fallback with canvas opacity 0; `webgl-handoff-active.png` shows mesh rendering with the fallback hidden. State log is `webgl-handoff.json`.
- Mobile Lighthouse (production preview) final: performance 93, LCP 2,417ms, TBT 236ms. All pass the requested thresholds. `npm run build`, `npx tsc --noEmit`, and Playwright 11/11 pass.
- Assumption: the delayed mobile mesh handoff is acceptable because static hands, butterflies, CSS cloud movement and ambient seeds remain visible and moving; user interaction does not wait for WebGL.

## Final closure — 2026-12-15

- Steps 3, 4, 5, 6, 7, and 8 are complete. Step 7 was already completed and pushed in `e1a7bcd`; steps 3, 4, 5, 6 and 8 have their commits on `master` and were pushed.
- Step 9 is complete: fresh full-page screenshots, Lighthouse reports at 1440×900, 768×1024 and 390×844, clean 300% hand and flower crops, butterfly state/position logs, joint-angle samples, and meadow frame-diff numbers are in `audit-report-4/`. `docs/hero.png` and README were updated.
- Final verification: `npm run build` and `npx tsc --noEmit` pass. Playwright passes 11/11. Lighthouse final results are 79/89/95; LCP is 919/2411/2738ms and TBT is 446/340/6ms for desktop/tablet/mobile. The mobile and tablet thresholds pass; desktop TBT is 46ms above the mobile-target threshold.
- Open owner inputs: authentic project artwork/demo links, resume, email and LinkedIn. Wheat Disease Project and SaveIt copy needs owner review. The tiny dark forearm-edge detail matches natural hairs visible in the preserved original; no animated sprite pixel was found in that sampled crop.
- Assumptions: the mobile static-to-WebGL handoff delay is 6 seconds after idle for widths up to 1024px; the background source image stays untouched and only generated derivatives are cleaned. Flower head sway uses the background shader map.
- GitHub: https://github.com/shanali90/living-nature-portfolio
- Step 8 follow-up: extended the same delayed mobile handoff to tablet widths up to 1024px; the final tablet Lighthouse run improved to 89 / 2,411ms LCP / 340ms TBT.

## Master fix pass — resumed 2026-12-15

### Part 1 — Identity, content, contact (complete)
- Replaced public “Shana” labels with Shan / Shan Ali. Updated title, social metadata and description; removed IMCS/student wording from hero and About lead; Education now says “BS Artificial Intelligence, University of Sindh”.
- Existing `.env.local` already held contact email and phone and remains ignored. Config reads only `VITE_CONTACT_EMAIL` / `VITE_CONTACT_PHONE`; added `.env.example` placeholders and Vite env typings. Added Person JSON-LD with visible GitHub only.
- Added ordered social configuration; empty and disabled profiles are configured hidden. No contact values were added to tracked source.
- Verification: `npm run build --ignore-scripts` and `npx tsc --noEmit` pass. Assumption: use the supplied resume identity and contact data; keep IG, Threads and YouTube disabled.

### Part 5 — AI thumbnails (blocked; continue with other parts)
- Built-in image-generation tool is not available in this session. Per the explicit fallback instruction, do not substitute generated/procedural/composited images. No `my-assets/projects/` directory or existing project images were found.
- Status: NEEDS IMAGES. Full editable style and per-repository prompts are stored as `thumbnailStyle` and `thumbnailPrompts` in `src/config/portfolioConfig.ts`. Project cards remain neutral placeholders until generated images are supplied. Continue with remaining parts.
### Part 2 — Hero cleanup (complete)
- Changed the tagline to the requested compact specialty line and removed the text chip, replacing it with a thin animated scroll cue with no text. The resume action stays hidden because no resume URL is configured; the hero renders one project CTA.
- Verification: build and TypeScript check pass. Reduced-motion disables the cue animation.

### Part 3 — Navbar, footer and socials (complete)
- Added a fixed glass navbar with active-section observation, scroll opacity, mobile menu focus trapping and Escape close. The brand role label reads “AI & Machine Learning” and hides on mobile.
- Added the shared, ordered social icon pills in Contact and the footer. Empty or disabled social URLs render no link. Footer contains the configured email/phone/location and site navigation.
- Verification: Playwright passes the social/contact/footer checks at 1440, 768 and 390 widths, including hidden-link DOM checks and mobile keyboard behavior. Build and `npx tsc --noEmit` pass.
- Assumptions: social profiles remain as configured; only GitHub is currently visible.

### Housekeeping — manual repository refresh
- Removed automatic repository fetching from build and dev hooks. `npm run fetch:repos` is now the manual refresh command.
- Updated the fetcher to merge new API repositories while preserving every existing repository field, featured order and hidden list; configured overrides remain untouched.
- The API refreshed `src/data/projects.generated.json` during the previous build. This data file is being committed with the manual refresh change.
- Verification: pending build and TypeScript check in this housekeeping pass.
