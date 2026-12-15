import React, { useEffect, useRef } from 'react';
import { ProjectsSection } from './ProjectsSection';
import { portfolioConfig, PortfolioCardItem } from '../config/portfolioConfig';
import '../styles/archive.css';

interface PortfolioArchiveProps {
  activeModal: { kind: 'showreel' } | { kind: 'work'; item: PortfolioCardItem } | null;
  onSelectWork: (item: PortfolioCardItem) => void;
  onCloseModal: () => void;
}

export const PortfolioArchive: React.FC<PortfolioArchiveProps> = ({
  activeModal,
  onSelectWork,
  onCloseModal,
}) => {
  const { cards, about, contact, identity, showreel } = portfolioConfig;
  const undergroundRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const undergroundImgRef = useRef<HTMLImageElement | null>(null);
  const panLayerRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, onCloseModal]);

  // Modal focus trap + scroll lock + initial focus + focus return.
  // Escape is handled by the effect above; this listener handles Tab only.
  useEffect(() => {
    if (!activeModal) return;

    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, [href], video, input, [tabindex]:not([tabindex="-1"]):not([disabled])'
        )
      ).filter((el) => {
        if (el.hasAttribute('disabled') || (el as HTMLButtonElement).disabled) return false;
        if (el.getAttribute('tabindex') === '-1') return false;
        const style = window.getComputedStyle(el);
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          el.getClientRects().length > 0
        );
      });

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      try {
        prevFocus?.focus?.();
      } catch {
        // Previously focused element may have been removed from the DOM.
      }
    };
  }, [activeModal]);

  // JS cover-pan for the pinned underground cross-section: size the pan layer to
  // cover the sticky viewport at the image's natural aspect, then pan it within
  // the overflow via --ug-x / --ug-y on the section (global.css consumes them as
  // .underground-pan-layer { transform: translate3d(var(--ug-x, 0px), var(--ug-y, 0px), 0) }).
  useEffect(() => {
    const section = undergroundRef.current;
    const sticky = stickyRef.current;
    const panLayer = panLayerRef.current;
    const img = undergroundImgRef.current;
    const imgRef = undergroundImgRef;
    if (!section || !sticky || !panLayer || !img) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const updatePanning = () => {
      rafId = null;
      const imgEl = imgRef.current;
      const stickyEl = stickyRef.current;
      const panLayerEl = panLayerRef.current;
      if (!imgEl?.naturalWidth || !stickyEl || !panLayerEl) return;

      const vw = stickyEl.clientWidth;
      const vh = stickyEl.clientHeight;
      if (!vw || !vh) return;

      const iw = imgEl.naturalWidth;
      const ih = imgEl.naturalHeight;
      if (!iw || !ih) return;

      const scale = Math.max(vw / iw, vh / ih);
      const bw = iw * scale;
      const bh = ih * scale;
      panLayerEl.style.width = `${bw}px`;
      panLayerEl.style.height = `${bh}px`;

      const overX = Math.max(0, bw - vw);
      const overY = Math.max(0, bh - vh);

      const rect = section.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      let p = Math.max(0, Math.min(1, -rect.top / total));
      if (motionQuery.matches) p = 0.5;

      let x = -overX / 2;
      let y = -overY / 2;
      if (overY > 2) y = -overY * p;
      else if (overX > 2) x = -overX * p;

      section.style.setProperty('--ug-x', `${x}px`);
      section.style.setProperty('--ug-y', `${y}px`);
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updatePanning);
      }
    };

    const handleLoad = () => updatePanning();

    if (img.complete && img.naturalWidth) {
      updatePanning();
    } else {
      img.addEventListener('load', handleLoad, { once: true });
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', scheduleUpdate);
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(sticky);
    }

    updatePanning();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      img.removeEventListener('load', handleLoad);
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', scheduleUpdate);
      }
      resizeObserver?.disconnect();
    };
  }, []);

  // Scroll-in reveal (opacity + translateY only) for staggered work cards
  useEffect(() => {
    const els = cardRefs.current.filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      els.forEach((el) => el.setAttribute('data-revealed', 'true'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <main className="archive-shell">
      {/* Continuous Underground Cross-Section Scene (~250vh) */}
      <section
        id="work"
        ref={undergroundRef}
        className="underground-scene"
        aria-label="Selected cuts and film editing"
      >
        {/* Top soil-tinted progressive blur bridge overlapping hero grass by 120px */}
        <div className="underground-top-bridge" aria-hidden="true" />

        {/* Sticky 100vh background viewport panning vertically from soil -> strata -> rocks -> water */}
        <div ref={stickyRef} className="underground-sticky-bg" aria-hidden="true">
          <div ref={panLayerRef} className="underground-pan-layer">
            <picture>
              <source
                media="(max-aspect-ratio: 1/1)"
                type="image/avif"
                srcSet="/assets/underground-tall-768.avif 768w, /assets/underground-tall-1280.avif 1280w, /assets/underground-tall-1664.avif 1664w"
                sizes="max(100vw, 67vh)"
              />
              <source
                media="(max-aspect-ratio: 1/1)"
                type="image/webp"
                srcSet="/assets/underground-tall-768.webp 768w, /assets/underground-tall-1280.webp 1280w, /assets/underground-tall-1664.webp 1664w"
                sizes="max(100vw, 67vh)"
              />
              <source
                media="(min-aspect-ratio: 1001/1000)"
                type="image/avif"
                srcSet="/assets/underground-768.avif 768w, /assets/underground-1280.avif 1280w, /assets/underground-1920.avif 1920w, /assets/underground-2560.avif 2560w, /assets/underground-3840.avif 3840w"
                sizes="max(100vw, 300vh)"
              />
              <source
                media="(min-aspect-ratio: 1001/1000)"
                type="image/webp"
                srcSet="/assets/underground-768.webp 768w, /assets/underground-1280.webp 1280w, /assets/underground-1920.webp 1920w, /assets/underground-2560.webp 2560w, /assets/underground-3840.webp 3840w"
                sizes="max(100vw, 300vh)"
              />
              <img
                ref={undergroundImgRef}
                className="underground-bg-img"
                src="/assets/underground-tall-1280.webp"
                alt=""
                width={1664}
                height={2496}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </picture>

            {/* Subtle caustic shimmer & tiny sparkles across the groundwater band */}
            <div className="water-caustic-band">
              <div className="water-caustic-shimmer" />
              <span className="water-sparkle water-sparkle--1" />
              <span className="water-sparkle water-sparkle--2" />
              <span className="water-sparkle water-sparkle--3" />
            </div>
          </div>

          {/* Readability gradient over underground strata */}
          <div className="underground-readability-scrim" />
        </div>

        {/* Foreground content inside the underground scene */}
        <div className="underground-content">
          <header className="underground-header">
            <div className="ui-chip">
              <svg
                className="ui-chip-icon"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.4" />
                <path d="M6.5 6.2L10.2 8L6.5 9.8V6.2Z" fill="currentColor" />
              </svg>
              <span>Selected cuts &amp; film editing</span>
            </div>
            <h2 className="underground-heading">Recent Works</h2>
          </header>

          <div className="works-stagger-grid">
            {cards.map((item, index) => (
              <article
                key={item.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className={`ref-card ${index % 2 === 1 ? 'ref-card--staggered' : ''}`}
                style={{ '--tint': item.tint } as React.CSSProperties}
              >
                <div className="ref-card-glow" aria-hidden="true" />
                <div className="ref-card-surface">
                  <button
                    type="button"
                    className="ref-card-stretch"
                    aria-label={`Preview cut: ${item.title}`}
                    onClick={() => onSelectWork(item)}
                  />
                  <img
                    className="ref-card-thumb"
                    src={item.thumbnail}
                    alt={item.title}
                    width={900}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />

                  {/* Top readability scrim + centered title + status row */}
                  <div className="ref-card-top-scrim" aria-hidden="true" />
                  <div className="ref-card-top">
                    <h3 className="ref-card-title">{item.title}</h3>
                    <div className="ref-card-status">
                      <span className="ref-card-status-dot" aria-hidden="true" />
                      <span>{item.status}</span>
                    </div>
                  </div>

                  {/* Bottom progressive blur + color-tinted haze */}
                  <div className="ref-card-bottom-blur" aria-hidden="true" />
                  <div className="ref-card-bottom-tint" aria-hidden="true" />

                  {/* Footer row */}
                  <div className="ref-card-footer">
                    <div className="ref-card-author">
                      <img
                        className="ref-card-avatar"
                        src={item.thumbnail}
                        alt=""
                        width={32}
                        height={32}
                        aria-hidden="true"
                      />
                      <div className="ref-card-author-text">
                        <span className="ref-card-category">{item.category}</span>
                        <span className="ref-card-meta">{item.meta}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="ref-card-pill-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectWork(item);
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M5.5 3.8L12 8L5.5 12.2V3.8Z"
                          fill="currentColor"
                        />
                      </svg>
                      <span>Preview cut</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom feather into deep groundwater teal-gray */}
        <div className="underground-bottom-feather" aria-hidden="true" />
      </section>

      {/* Deep teal-gray slate continuation (seamless from groundwater) */}
      <div className="subterranean-slate">
        <ProjectsSection />
        <section id="about" className="archive-section">
          <div className="about-layout">
            <div>
              <div className="ui-chip" style={{ marginBottom: '16px' }}>
                <span>Editorial Approach</span>
              </div>
              <h2 className="archive-heading">{about.heading}</h2>
              <p className="about-lead">{about.lead}</p>
              <p className="about-body">{about.body}</p>
            </div>

            <ul className="discipline-list">
              {about.disciplines.map((disc) => (
                <li key={disc.title} className="discipline-item">
                  <h3 className="discipline-title">{disc.title}</h3>
                  <p className="discipline-detail">{disc.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <footer id="contact" className="archive-section">
          <div className="contact-footer">
            <div>
              <div className="ui-chip" style={{ marginBottom: '16px' }}>
                <span>{identity.availability}</span>
              </div>
              <h2 className="archive-heading">{contact.heading}</h2>
              <p className="about-body">{contact.note}</p>
              <a className="contact-email" href={`mailto:${identity.email}`}>
                {identity.email}
              </a>
            </div>

            <div className="contact-meta">
              <span>
                {identity.fullName} · {identity.location}
              </span>
              <div className="contact-socials">
                {contact.socials.map((soc) => (
                  <a key={soc.label} href={soc.href}>
                    {soc.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Preview Modal using the same Card Design System */}
      {activeModal && (
        <div
          className="reel-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reel-modal-title"
          onClick={onCloseModal}
        >
          <div
            ref={dialogRef}
            className="ref-modal-card"
            style={
              {
                '--tint':
                  activeModal.kind === 'showreel' ? showreel.tint : activeModal.item.tint,
              } as React.CSSProperties
            }
            onClick={(e) => e.stopPropagation()}
          >
            <img
              className="ref-modal-bg"
              src={
                activeModal.kind === 'showreel'
                  ? showreel.thumbnail
                  : activeModal.item.thumbnail
              }
              alt=""
              aria-hidden="true"
            />
            <div className="ref-modal-tint" aria-hidden="true" />

            <div className="ref-modal-inner">
              <div className="reel-modal-header">
                <div>
                  <div className="ui-chip" style={{ marginBottom: '12px' }}>
                    <span className="ref-card-status-dot" aria-hidden="true" />
                    <span>
                      {activeModal.kind === 'showreel'
                        ? `Showreel · ${showreel.year}`
                        : activeModal.item.status}
                    </span>
                  </div>
                  <h3 id="reel-modal-title" className="ref-modal-title">
                    {activeModal.kind === 'showreel' ? showreel.title : activeModal.item.title}
                  </h3>
                </div>

                <button
                  type="button"
                  ref={closeBtnRef}
                  className="reel-modal-close"
                  aria-label="Close preview"
                  onClick={onCloseModal}
                >
                  ×
                </button>
              </div>

              <div className="reel-modal-stage">
                {(activeModal.kind === 'showreel'
                  ? showreel.videoUrl
                  : activeModal.item.videoUrl) ? (
                  <video
                    className="reel-modal-video"
                    controls
                    autoPlay
                    playsInline
                    src={
                      activeModal.kind === 'showreel'
                        ? showreel.videoUrl
                        : activeModal.item.videoUrl
                    }
                  />
                ) : (
                  <div className="reel-modal-placeholder">
                    <p className="hero-eyebrow-script" style={{ fontSize: '2rem', marginBottom: '0.2em' }}>
                      preview cut
                    </p>
                    <p className="ref-modal-note">
                      Add a <code>videoUrl</code> in <code>src/config/portfolioConfig.ts</code> to
                      embed your MP4/WebM cut directly in this player.
                    </p>
                  </div>
                )}
              </div>

              <div className="ref-modal-footer">
                <p className="ref-modal-synopsis">
                  {activeModal.kind === 'showreel'
                    ? showreel.notes
                    : `${activeModal.item.role} — ${activeModal.item.synopsis}`}
                </p>

                <button
                  type="button"
                  className="ref-card-pill-btn"
                  onClick={onCloseModal}
                >
                  <span>Close</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
