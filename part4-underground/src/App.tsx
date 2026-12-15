import React from 'react';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { PortfolioArchive } from './components/PortfolioArchive';

// The navbar lives at the app level (outside the hero's stacking context) so it
// stays visible, and above the underground scene, for the whole page.
export const App: React.FC = () => (
  <>
    <Navigation />
    <HeroSection />
    <PortfolioArchive />
  </>
);
export default App;
