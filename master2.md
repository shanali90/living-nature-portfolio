MASTER FIX PASS. Work through ALL parts in order without asking me questions. Log assumptions in PROGRESS.md. After each part: npm run build and npx tsc --noEmit pass, commit "master N: short description", push. Resume from PROGRESS.md if interrupted. Never delete my-assets/ or originals. IMPORTANT: I have looked at the real screenshots and these defects are REAL. Do not dismiss any as "natural" or "minor". Verify each by looking at your own screenshots at 200-300% zoom, and mark it open if you can't prove it fixed.

PART 1: IDENTITY, CONTENT, CONTACT
- The name is "Shan" / "Shan Ali", NEVER "Shana". Grep everything (src, config, index.html, meta/og tags, alt text, aria-labels, README, footer, scripts) for "Shana", "shana", "IMCS", "surge.sh", "shanacuts", "hello@" and fix or remove. Page title: "Shan Ali — AI & Machine Learning Engineer".
- The portfolio is general-purpose and professional. Remove "IMCS" and "student at" from the hero, title and meta. Meta description: "AI & Machine Learning engineer building practical systems in computer vision, NLP and intelligent agents." Education may appear only in About, as "BS Artificial Intelligence, University of Sindh".
- Contact (from my resume): email shanalikeerio123@gmail.com, phone +92 311 321 7739, location Jamshoro, Sindh, Pakistan, GitHub https://github.com/shanali90. Do NOT include any video-editing, YouTube or Instagram links or content. Do NOT use the video-editor resume as the site resume; hide the "Download resume" button unless config.resumeUrl points to an existing file.
- Privacy: put the email and phone in .env.local as VITE_CONTACT_EMAIL / VITE_CONTACT_PHONE (gitignored), add .env.example with placeholders, and read them in config. Render them as mailto:/tel: links created client-side, never in committed source. If a value is missing, hide that item. Never commit the real values to the public repo. Contact heading: "Open to opportunities."

PART 2: HERO CLEANUP (text and design)
- Keep: eyebrow "where", headline "human insight / & machine learning." Replace the long tagline with ONE short line (max about 65 characters): "AI & Machine Learning · Computer Vision · NLP · Intelligent Agents".
- Exactly ONE button: "View projects". Delete the second "SELECTED PROJECTS" chip. Add a small animated scroll cue (thin line or chevron, no text). Layout: eyebrow, headline, tagline, button, with generous spacing on an 8px scale. Keep the hands clear of the text.

PART 3: NAVBAR, HEADER, FOOTER (design principles)
- Design tokens: 8px spacing scale, a type scale, a 12-column grid with max-width 1200px and one consistent left edge for all sections, consistent radii, and a documented set of tokens in src/styles/tokens.css.
- Navbar: fixed floating glass pill, top 16px, width min(1120px, 100% - 32px), height 56px, backdrop-filter blur(16px) saturate(1.4), background rgba(10,20,24,0.35), 1px rgba(255,255,255,0.14) border, soft shadow. Left: brand "Shan" (serif) + small role label "AI & Machine Learning" (hide the label on mobile). Right: Projects, About, and a filled white pill "Contact". Active-section highlight through IntersectionObserver with a sliding indicator (transform only). On scroll past the hero, increase background opacity to about 0.6. Mobile: hamburger opening a full-width glass sheet with focus trap and Escape. Visible focus rings, text contrast at least 4.5:1.
- Footer: dark glass-style footer that fades in from the section above (no hard edge). 3 columns: brand + one-line role; navigation; contact (email, phone, location, GitHub). Bottom bar: "© 2026 Shan Ali" and "Built with React, TypeScript and WebGL". Remove any old film/editing footer text.

PART 4: RESTORE THE UNDERGROUND SCENE (soil, rocks, water) AND END THE HARD CUT
- The hero currently ends in a hard flat edge into plain dark teal. Earlier commits had the sharp underground cross-section (soil with roots, strata, rocks, water) behind the cards. Find it with git log / git show and restore those files, then rebuild the Featured projects section inside it.
- No hard edge anywhere: the hero grass overlaps the soil top by about 120px with a soil-tinted gradient and a noise-masked feather, and the bottom of the scene (water and rock) fades into the dark teal of "More projects", About, Contact and footer. The scene must cover the whole Featured section top to bottom, so soil, strata, rock and water are all visible as the user scrolls.
- Sharpness: never scale an underground asset above 1.25x its source pixels at device DPR. If my-assets/ has `underground-tall*`, use it as a vertical pan texture. Otherwise use the original cross-section at its native aspect with horizontal pan plus small vertical parallax, and extend with soft mirror-blended strata if more height is needed. Do not stretch it or blur it.

PART 5: PROJECT CARDS: UNIQUE THUMBNAILS, NOT FLAT
- EVERY visible project card (Featured and More projects) gets its own unique thumbnail. Priority per project: (1) my-assets/projects/<repo>.(png|jpg|webp) if present; (2) if you have an image-generation tool, generate one from the prompt in config; (3) otherwise build it with scripts/build-thumbnails.mjs: render at 1200x1600 and 600x800 WebP/AVIF through Playwright from an HTML/SVG template, using a different photographic crop of my own assets (meadow, sky/clouds, roots, rock, water, flowers) as the base, a consistent dark-teal/leaf-green grade, and a project-specific overlay: Jarvis = glowing orb + neural lines; Face Attendance = landmark mesh + detection boxes on an abstract silhouette; Wheat Disease = grain/leaf crop + detection boxes and score tags; CV Screening = stacked document cards + score bars; ResumeIQ = glass resume page with highlighted keywords; YouTube Summarizer = player frame turning into text lines; Nova chatbot = chat bubbles; NLP Lab = word-vector scatter with cosine arcs; SaveIt = phone mock with saved cards; others = a node graph. No flat colors and no saturated gradient fills.
- Verify uniqueness with a perceptual hash: every pair must differ by at least 12 bits. Fail the build step otherwise.
- Cards must feel dimensional: image fills the card, progressive-blur bottom with tint from the image, soft tinted glow, hover lift and a subtle inner parallax of the thumbnail (transform only, max 4deg tilt, disabled for reduced motion). Keep the click-to-open modal; the GitHub link only inside the modal. Check that the modal, deep links and keyboard behavior still work.

PART 6: BUTTERFLIES: REBUILD WITH REAL SHAPES AND PHYSICS
- Delete ALL cutout-based butterfly sprites (some contain flower fragments) and any leftover butterfly pixels in the backdrop. Draw butterflies as vector SVG instead: at least 2 species, a monarch (orange gradient wings, black veins, black borders with two rows of white dots, dark body with white thorax dots, two clubbed antennae, separate forewing and hindwing paths) and a small blue butterfly that matches the blue flowers. Symmetry must be exact. Each wing half is a separate element for a 3D flap (rotateY around the body edge, perspective on).
- Count: 8 on desktop, 5 on tablet, 4 on mobile.
- Physics (fixed-step integrator, seeded per butterfly, delta clamped): each butterfly is a point mass. Each wingbeat applies an upward + forward impulse, gravity pulls between beats (visible bobbing), drag damps speed, a wander steering force with a limited turn rate makes erratic zigzag flight. Wingbeat about 5-9Hz with an asymmetric downstroke, flap bursts of 3-6 followed by glides with wings in a V. Body pitch follows velocity and bank follows lateral acceleration. Depth z changes scale and opacity. The wind gust field from the meadow shader pushes them. They approach flowers and perches with decelerating flaps, flare, then land. Perched: slow wing open/close every 2-4s, antenna twitch, sway with the perch. Takeoff: quick flap burst upward. Flee from the cursor, clicks, fast scroll and hand taps with an impulse that decays. Keep the perch system (finger tips, flowers, headline letters, section titles, card top edges, never buttons or links) and scroll migration to the next sections.
- Verify: a 120s headless run logging each butterfly's state transitions (FLY, APPROACH, LAND, REST, TAKEOFF), speed and wingbeat frequency. Assert that no butterfly is static in FLY, there are no sprite fragments anywhere, and screenshot 300% crops of every species in flap and rest poses to check for artifacts. Look at them yourself.

PART 7: CLOUDS LEAVING THE EDGES AFTER REPEATED CLICKS
- Clicking repeatedly accumulates cloud/sky offsets (cloudPush, skyShift or UV shift) until the layer edges show. Fix: every sky and cloud layer gets at least 10vw overscan on each side, bands wrap seamlessly by modulo tiling, offsets are driven by a critically damped spring that returns to rest and saturates (tanh or hard clamp) instead of adding without limit, clicks are rate limited, and any shader sky sampling uses clamped or mirrored UVs. Verify with 40 clicks in 4 seconds at random positions, then screenshot all four edges and assert no transparent, black or hard-seam strips.

PART 8: HAND EDGES
- The human forearm still has a dark serrated edge along its top contour, and there is a lighter vertical strip at the image's right edge (the image rectangle is visible). These are cutout artifacts, not hair. Rebuild the forearm alpha: smooth the top contour with a spline, remove dark edge pixels by color-bleeding the interior skin color outward (fill the edge band from interior colors) before masking, feather 1.5px, and extend the forearm image beyond the viewport edge so no rectangle or strip ever shows. Check over sky and grass at 300% and show me the crop. Do the same quick check for the robot hand.

PART 9: VERIFY AND FINISH
- Re-run Playwright and Lighthouse at 1440x900, 768x1024 and 390x844 into /audit-report-5/. Include: full-page screenshots with scroll-in elements triggered, a text scan that fails on "Shana", "IMCS", "edit", "film", "showreel" and "Recent Works", a check that no committed file contains my email or phone number, thumbnail uniqueness numbers, butterfly logs and crops, the 40-click edge test, and hand crops.
- Update the README and docs screenshots, commit and push. Report only at the end: what's fixed, what is still open, assumptions.


REPLACE the thumbnail instructions in PART 5. Do NOT use procedural or composited thumbnails or any fallback. Every visible project card (Featured and More projects) gets its own AI-generated cinematic image.

1) Use your built-in image generation tool/skill. Generate one portrait 3:4 image per project at least 1536x2048. Save each as my-assets/projects/<repo-name>.png (keep my existing files if I already put one there).
2) Shared style (store it in config as thumbnailStyle and append it to every prompt): "Cinematic photorealistic, portrait 3:4, soft natural golden-hour light, deep teal and leaf-green palette, shallow depth of field, volumetric light, fine film grain, subtle floating holographic overlays, no text, no letters, no logos, no recognizable real faces."
3) Prompts (store each in config, editable):
- mark-liv-jarvis: a calm translucent blue-white glowing orb hovering above a wildflower meadow at dusk, thin neural-network light threads rising into soft clouds.
- AI_based_face_attendance: a sunlit modern classroom window with students seen only as silhouettes from behind, delicate cyan facial-landmark mesh and detection brackets floating over one abstract silhouette, green trees outside.
- wheat_disease_project: macro of golden wheat ears at sunrise, one leaf with small spots highlighted by a thin cyan scan grid and subtle bounding boxes, dewdrops.
- ai-cv-screening-tool: a clean desk at golden hour, a stack of paper resumes lifting into glowing data particles that arrange into ranked columns of light, a small green plant.
- resumeiq: a translucent glass document made of light with highlighted keyword bars connected by thin lines, on a dark wood desk beside a small plant, soft rim light, abstract lines only with no readable text.
- ai-youtube-video-summarizer: a floating video player frame by a calm river and trees, its edges dissolving into streams of short glowing lines that flow into an open notebook, no readable text.
- Nova-Ai-chatboat: soft glowing conversation bubbles made of light drifting through clouds at sunrise around a gentle central orb, no text.
- nlp-lab-04-bow-cosine: macro of tree roots and moss with luminous word-vector points scattered in 3D, joined by arcs of light, two arrows showing the angle between them.
- saveit-review: a floating smartphone with glowing saved cards and bookmarks cascading out, resting on a mossy rock beside a stream, no app text.
- every other visible repo (for example -labsoftPilot): read the repo's README and files, write a fitting prompt in the same style, and store it in config.
4) Quality gate: view every generated image at full size yourself. Reject and regenerate (up to 3 tries each) any image with readable or garbled text, logos, distorted hands or faces, artifacts, a flat or muddy look, or a composition that doesn't fit a 3:4 card. Keep the main subject in the middle 70% so the card's title area and bottom blur don't cover it.
5) Optimize each image into portrait WebP/AVIF at 1200x1600 and 600x800 in public/assets/projects/ with srcset. Check uniqueness by perceptual hash: every pair must differ by at least 12 bits, otherwise regenerate the closer one.
6) If this Codex session has no image generation tool, do not substitute anything. Write "NEEDS IMAGES" with the full prompt list into PROGRESS.md, keep the cards on a neutral dark glass placeholder with a subtle icon, and continue with the other parts.

Add a social links system, config-driven. Keep it professional and consistent with the glass design (navbar, cards).

1) In portfolioConfig.ts add a socials array: { id, label, url, visible }. Pre-fill these:
- github: https://github.com/shanali90 (visible)
- linkedin: "" (fill later)
- kaggle: ""
- huggingface: ""
- x: ""
- medium: ""
- instagram: https://www.instagram.com/_shanali0.9 (visible: false until I confirm)
- threads: https://www.threads.com/@_shanali0.9 (visible: false)
- youtube: "" (visible: false; it was my video-editing channel, so keep it off by default)
Any item with an empty url or visible: false is hidden completely: no empty icon, no broken link.

2) UI: small glass icon pills (inline SVG icons using currentColor, 44px touch target, 1px hairline border, backdrop blur, hover lift and glow with transform/opacity only, visible focus ring, aria-label like "Shan on LinkedIn"). Show them in the footer contact column and in the Contact section. All links open in a new tab with rel="noopener noreferrer". Order: GitHub, LinkedIn, Kaggle, Hugging Face, X, Medium, Instagram, Threads, YouTube.

3) SEO: add JSON-LD Person schema in index.html or at runtime with name "Shan Ali", jobTitle "AI & Machine Learning Engineer", and sameAs built from the visible social URLs only.

4) Do not put my email or phone in this config; they stay in .env.local as before. Do not add any video-editing content.

5) Verify: screenshots of the footer and Contact section at 1440, 768 and 390 width, hidden items really absent from the DOM, keyboard focus order works, no console errors. Build, tsc, commit, push.
