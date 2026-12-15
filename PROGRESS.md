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
