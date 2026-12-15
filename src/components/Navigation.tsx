import React, { useEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../config/portfolioConfig';

export const Navigation: React.FC = () => {
  const { identity, navigation } = portfolioConfig;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(`#${e.target.id}`); }), { rootMargin: '-35% 0px -55% 0px' });
    navigation.forEach(n => { const el = document.querySelector(n.href); if (el) observer.observe(el); });
    const scroll = () => setScrolled(window.scrollY > window.innerHeight * 0.75);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (!open || e.key !== 'Tab' || !navRef.current || matchMedia('(min-width: 641px)').matches) return;
      const items = [...navRef.current.querySelectorAll<HTMLElement>('.nav-menu-toggle, #primary-nav a[href]')];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    scroll();
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('keydown', key);
    return () => { observer.disconnect(); removeEventListener('scroll', scroll); removeEventListener('keydown', key); };
  }, [navigation, open]);

  return (
    <header ref={navRef} className={`hero-nav ${open?'is-open':''} ${scrolled?'is-scrolled':''}`}>
      <a href="#top" className="hero-brand">
        <span>{identity.brandName}</span>
        <span className="hero-brand-role">AI &amp; Machine Learning</span>
      </a>

      <button className="nav-menu-toggle" aria-expanded={open} aria-controls="primary-nav" aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(v=>!v)}><span/><span/><span/></button>
      <nav id="primary-nav" aria-label="Primary navigation">
        <ul className="hero-nav-links">
          {navigation.map((item) => (
            <li key={item.href}>
              <a className={`hero-nav-link ${active===item.href?'is-active':''} ${item.href==='#contact'?'hero-nav-contact':''}`} href={item.href} onClick={()=>setOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};
