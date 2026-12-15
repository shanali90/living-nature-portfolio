import React, { useEffect, useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { PortfolioArchive } from './components/PortfolioArchive';
import { portfolioConfig, PortfolioCardItem } from './config/portfolioConfig';

type ModalState = { kind: 'showreel' } | { kind: 'work'; item: PortfolioCardItem } | null;

export const App: React.FC = () => {
  const [activeModal, setActiveModal] = useState<ModalState>(null);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--font-ui',
      `'${portfolioConfig.uiFont}', 'DM Sans', system-ui, -apple-system, sans-serif`
    );
  }, []);

  return (
    <>
      <HeroSection onOpenShowreel={() => setActiveModal({ kind: 'showreel' })} />
      <PortfolioArchive
        activeModal={activeModal}
        onSelectWork={(item) => setActiveModal({ kind: 'work', item })}
        onCloseModal={() => setActiveModal(null)}
      />
    </>
  );
};

export default App;
