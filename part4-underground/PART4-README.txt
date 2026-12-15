PART 4: underground scene (soil, roots, strata, rock, water)

Unzip this INTO your project folder and choose "Replace" for existing files.

Changed files (3):
  src/App.tsx                          navbar moved out of the hero so it stays visible on the whole page
  src/components/HeroSection.tsx       removes <Navigation/> (now in App) and adds the soil fade at the hero bottom
  src/components/PortfolioArchive.tsx  wraps the projects in the underground scene

New files (2):
  src/components/UndergroundScene.tsx
  src/styles/underground.css

Then run:  npm run build
Uses existing assets: public/assets/underground-tall-768/1280/1664 (.avif/.webp)
