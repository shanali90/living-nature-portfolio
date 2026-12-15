import React from 'react';
import { portfolioConfig } from '../config/portfolioConfig';

export const Navigation: React.FC = () => {
  const { identity, navigation } = portfolioConfig;

  return (
    <header className="hero-nav">
      <a href="#top" className="hero-brand">
        <span>{identity.brandName}</span>
        <span className="hero-brand-role">{identity.roleTitle}</span>
      </a>

      <nav aria-label="Primary navigation">
        <ul className="hero-nav-links">
          {navigation.map((item) => (
            <li key={item.href}>
              <a className="hero-nav-link" href={item.href}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};
