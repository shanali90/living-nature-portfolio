Big quality + liveness pass. The last audit passed on numbers but the page still has obvious visual defects and feels dead. For EVERY item below, verify by viewing real screenshots at 200-300% zoom, not just metrics. Do not claim anything is fixed without a screenshot crop as proof. Smoothness is the top priority: transform/opacity or GPU only, no per-frame React state, pause when the tab is hidden, respect prefers-reduced-motion.

1) CLEAN PLATE: remove the smudged inpaint blobs
- The hero backdrop has large blurry green clover-shaped smears where the baked butterflies were inpainted out (near the robot hand, left of "Selected Cuts", right of "Selected Works", bottom right).
- Redo it properly. First check my-assets/ for `meadow-no-butterflies*`; if present, use it as the source. Otherwise redo the inpainting from the ORIGINAL meadow file with tight masks (dilate about 4-6px) using a real inpainting model (LaMa via simple-lama-inpainting, or similar) and patch-based texture synthesis from neighboring grass. Then re-grade and re-grain the patches to match the surrounding sharpness and noise.
- Verify: crop all former butterfly locations at 300%. There must be no blur, no repeated pattern and no color shift. Compare sharpness (Laplacian variance) of each patch against its neighbors and fail if a patch is below 70% of them.

2) HANDS: remove the thick dark borders properly
- Rebuild both cutouts from the originals. The human forearm top edge has a jagged dark hairy fringe left from the black studio background, and the robot hand has dark halos. Use proper alpha matting plus foreground color decontamination (pymatting closed-form or KNN matting with estimate_foreground_ml), refine hair edges, and erode only when needed. Then add edge light-wrap: blend a few px of the local backdrop color (sky or grass) into the hand's edge so it sits inside the scene.
- Test the cutouts over the sky, over the grass and over a mid-gray background at 300%. There must be no dark outline anywhere. Also redo the butterfly sprites' halos (see 5).
- Verify: measure the mean luminance of the 3px band just inside the alpha edge vs 10px inside. Fail if the edge band is more than 12% darker (excluding true shadows).

3) HAND ANIMATION: real fingers, no whole-hand jerking
Problem: each hand is one rigid image, so the "tap" is the entire hand jerking every 1-2s. Remove all periodic whole-hand rotate/translate pulses.
- Build a 2D skinned mesh for each hand (Live2D/Spine style) in the shared WebGL context: triangulate the alpha silhouette (about 1500-3000 triangles), define a skeleton (wrist, thumb 2 joints, index/middle/ring/pinky 3 joints each) with joint positions annotated from the image (view the images and store coordinates in config), and paint smooth blend weights so joints bend without cracks or stretching artifacts. Forearm and palm weights are fixed.
- Idle life: continuous slow noise-driven micro-rotations on every finger joint (±1-3deg, different frequencies per finger, never in sync), a slow breathing drift of the whole hand (±6px, period 9-14s, eased, never stepped), and a gentle approach/retreat (7-10s). All motion must be continuous and eased, with no visible steps.
- Tap gesture: the human index finger curls 8-14deg over 0.5-0.8s with ease-in-out and a small overshoot, in bursts of 2-4 taps with random pauses (3-7s). Neighboring fingers follow at 20-30% amplitude with 40-80ms lag. The robot index mirrors with 150-250ms delay and servo-style easing (quick start, soft settle, tiny hold), with a small joint glow pulse.
- Fallback only if the mesh can't be made crack-free: 3-5 pose frames per hand crossfaded. Say so in the report.
- The cropped arm ends must stay at least 15vw beyond the viewport edge in every animation state.

4) HAND PLACEMENT: fix the composition (design principles)
- Layout grid: both fingertips on nearly the same horizontal axis, within ±3vh (or a deliberate Creation-of-Adam offset of 4-6vh, same on both sides). The gap's center sits on the horizontal center of the headline, and the gap height matches the headline block.
- The hands live in the sky zone, above the hill crest. Hands must NOT touch or overlap the tagline, buttons or the "Selected Works" chip. Right now the robot fingers reach down into the tagline.
- Balance visual weight: both hands have the same apparent size (the robot currently looks heavier than the human). Scale per hand if needed. Arm entry points are symmetric in height, with mirrored angles (about -10deg robot, +10deg human).
- Reposition the hero backdrop (object-position / crop) so the hill crest sits at about 62-68% of viewport height. That gives a proper sky stage for hands + headline. Do this on desktop, tablet and mobile (mobile: hands above the headline, stacked clear of text).
- Match grade between hands and backdrop (shared color grade and grain in the same GL pass).

5) BUTTERFLIES: rebuild so they behave like real ones
Problems: cutouts have dark green halos, the flap is a flat robotic loop, flight paths are mechanical, they never rest, and nothing connects them to the content.
- Sprites: redo clean cutouts (see item 2 matting), split into left/right wing halves, flap by rotating each half around the body axis in 3D (perspective on). Add a depth scale and a soft shadow-free look matching scene light.
- Flight model (per butterfly, running in one shared rAF loop):
  - FLY: speed 50-140px/s with a smooth wander (noise-driven heading, about 20-40% erratic zigzag), vertical bob of 8-16px, banking proportional to turn rate (±25deg). Wing beats come in bursts of 3-5 flaps at 4-6Hz followed by a glide of 0.4-1.2s.
  - APPROACH: curved descent toward a chosen perch with decelerating flaps.
  - LAND: settle on the perch, wings fold slowly.
  - REST: 3-12s, wings slowly open/close every 2-4s, an occasional antenna twitch and a tiny sway if the perch moves.
  - TAKEOFF: a quick flap burst upward, then FLY again.
  - Disturbances: pointer gets close, click, fast scroll, or a hand tap near the perch trigger an early takeoff.
- PERCH SYSTEM (data-perch anchors, registered in config with local offsets):
  - The robot hand's fingertip and knuckles and the human hand's index finger. These follow the bone transforms every frame so the butterfly rides the moving finger.
  - Flower heads in the meadow (from the sway map in item 6) that sway with the flower.
  - The hero headline: the top edge of the letters of "quiet light" and the "&". Also the tops of the card titles and "Recent Works".
  - The top corners and edges of the work cards.
  - Never perch on buttons or links.
- SCROLL MIGRATION: the butterfly layer spans the whole document (position absolute in page coordinates, pointer-events none). As the user scrolls down, butterflies in the hero leave their perches, follow the scroll with lag (they descend with it), and choose perches in the current viewport region: the section title and card edges. Scrolling back up brings some of them back. Keep 4-6 visible per viewport (3 on mobile), 8 total max.
- Reduced motion: butterflies rest statically on perches.
- Verify: run a 120s headless session and log the state transitions. Each butterfly must go FLY, LAND, REST, TAKEOFF at least once, with each perch type used at least once. Log that no butterfly is stationary while in FLY.

6) MEADOW LIVENESS: flowers, grass and sky must visibly move
Problem: nothing in the meadow visibly moves and no flower sways.
- Build a pre-computed sway map from the clean plate (scripts/build-sway-map.py, saved to the repo):
  - R = sway weight (0 in sky, increasing toward the foreground and blade tips; use a monocular depth model like Depth Anything V2 Small if available, otherwise a vertical-gradient heuristic).
  - G = per-flower random phase (segment flower heads by color: white, pink, blue, yellow blobs, connected components).
  - B = stem-pivot offset (pivot about 40-120px below each flower head).
- Shader motion (visible, not subtle): a wind gust wave that travels across the hill every 8-12s (amplitude 6-14px at the near grass, less far away), two noise octaves for blades, and each flower head sways and tilts (±2-4deg) around its stem pivot with its own phase and a slightly faster frequency than the grass. Keep strong detail (no blur).
- Extra life: slow cloud shadows drifting across the hill (soft multiply layer), 20-30 drifting pollen/dust motes in the sunlight with soft glints, occasional floating seeds/fluff crossing the sky, and clouds drifting at 3 parallax speeds. Click/tap: shockwave ring through the grass + gust + petal burst.
- Verify: capture frames 500ms apart and compute per-region pixel difference for the sky, far grass, near grass and flower regions. All must show motion above a threshold. Attach a 6s side-by-side GIF or frame strip.

7) POLISH BUGS
- Buttons show "?" ("Selected Cuts ?", "SELECTED WORKS ?"). The UI font has no arrow glyph. Replace the characters with inline SVG arrow icons everywhere.
- Hard flat seam where the hero grass ends and the soil begins (visible as a straight line at the top of the underground section). Feather it with overlapping blades, a soil-tinted gradient and a short noise-masked edge, so no horizontal line exists at any width.
- Contrast is still below AA: .hero-headline 2.64:1, .hero-eyebrow-script 2.66:1, .hero-tagline 2.23:1 mobile. Add a soft radial veil behind the lockup and a stronger text-shadow, then re-measure. Targets: 3:1 or higher for the headline and 4.5:1 or higher for small text.

8) PERFORMANCE (mobile Lighthouse 46, LCP 7.1s, TBT 2.5s)
- Render the first frame from the static image, then init WebGL after first paint (requestIdleCallback) and crossfade to the canvas.
- Use one WebGL context for backdrop + hands. On mobile render at 0.6x, 30fps, 1 noise octave, a lighter mesh. Early-out the sky pixels. Pause offscreen and in hidden tabs. No readPixels.
- Preload only the right hero image per viewport, self-host fonts and use font-display swap. Target mobile performance at least 75, LCP under 3s, TBT under 400ms.
- The headless fps figures come from software WebGL, so measure real frame time via requestVideoFrameCallback or performance marks instead.

9) VERIFY (save to /audit-report-3/)
- Re-run Playwright + Lighthouse at 1440x900, 768x1024 and 390x844.
- Add visual checks: 300% crops of both hand edges and every former butterfly location, a frame-diff liveness report (item 6), a butterfly state log (item 5), and finger-bone angle logs over 20s showing continuous motion with no whole-hand jerks.
- Take full-page screenshots top to bottom at each viewport and look at them yourself before writing the report.
- REPORT.md has a before/after table per item with screenshot links. Anything not proven stays marked open.