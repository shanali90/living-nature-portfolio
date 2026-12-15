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
- Done: retained existing split left/right sprite assets, 8 sprite cap, reduced-motion branch, and CSS/WAAPI flight paths. Rebuilt clean sprite cutouts in step 2.
- In progress: requested shared state machine, content/hand-following perches, scroll migration, early takeoff triggers, and 120-second transition log are not implemented or proven. Existing implementation is deterministic looping flight, so not equivalent.
- Left: finish those behaviors and capture state transition evidence.
- Assumptions: keep existing motion implementation as baseline while extending, rather than replacing sprites/components wholesale.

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

## Part A — Remove film editing content and rewrite copy
- Done: changed hero, navigation, role, page title, social metadata, About and Contact to AI/ML content; removed the video card/modal section and old card images; resume CTA and email/LinkedIn fields are hidden because no files/values are configured. About bio matches the GitHub profile bio. README notes display-name check (GitHub says “Shan”).
- Done: scanned `src/`, `index.html`, and `README.md` for requested editing terms; no matches.
- Assumptions: keep configured display name “Shana” for the interface while noting the GitHub profile name mismatch in README. Nature scene remains as requested.
- Left: Part B project details/modal QA and Part C multi-viewport checks.

## Part B — Projects redesign
- In progress: generated project catalog and modal UI implemented; order/hidden repos configured. GitHub API rate-limited unauthenticated requests during this run, so a one-time authenticated `gh api` enrichment filled accessible README and language data without storing tokens. Missing READMEs remain marked in JSON.
- Missing project thumbnails: no `my-assets/projects/` directory was present; all visible project cards currently use neutral dark fallback artwork.
- Missing demos: no demo assets or URLs configured; no resume file, email, or LinkedIn URL exists in config.
- Left: ensure all visible summaries/features are specific and accurate; implement demo walkthroughs for at least three featured projects; run modal/hash/keyboard and overflow checks. Missing README details for mark-liv-jarvis, wheat_disease_project, ai-cv-screening-tool, resumeiq, ai-youtube-video-summarizer, AI_based_face_attandence, nlp-lab-04-bow-cosine, Nova-Ai-chatboat and saveit-review require owner review if still flagged.
