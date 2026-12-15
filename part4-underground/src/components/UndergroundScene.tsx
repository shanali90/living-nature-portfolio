import React, { useEffect, useRef } from 'react';
import '../styles/underground.css';

/**
 * Underground cross-section scene (soil -> roots -> strata -> rock -> water).
 *
 * The image is pinned (position: sticky) behind the project cards and panned
 * vertically as the page scrolls, so the visitor "descends" through the layers.
 *
 * Sharpness rules:
 *  - The image is never stretched: its box always keeps the natural aspect ratio.
 *  - It is scaled with "cover" logic (width >= viewport, height >= viewport),
 *    so a tall source is shown at roughly 1:1 and is only enlarged when the
 *    source is shorter than the viewport.
 *  - The <source sizes> are updated to the real rendered width, so the browser
 *    picks the sharpest file (768 / 1280 / 1664) for the viewport and DPR.
 *
 * Only transform and opacity are animated. No React state is updated on scroll.
 */

const WIDTHS = [768, 1280, 1664];
const srcSet = (ext: 'avif' | 'webp') =>
  WIDTHS.map((w) => `/assets/underground-tall-${w}.${ext} ${w}w`).join(', ');

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const UndergroundScene: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const sticky = stickyRef.current;
    const pan = panRef.current;
    const img = imgRef.current;
    if (!scene || !sticky || !pan || !img) return;

    let raf = 0;
    let imgW = 0;
    let imgH = 0;
    let lastSizes = 0;

    const measure = (): boolean => {
      const vw = sticky.clientWidth;
      const vh = sticky.clientHeight;
      if (!vw || !vh || !img.naturalWidth || !img.naturalHeight) return false;
      const aspect = img.naturalHeight / img.naturalWidth;
      imgW = Math.max(vw, vh / aspect);
      imgH = imgW * aspect;
      pan.style.width = `${imgW}px`;
      pan.style.height = `${imgH}px`;
      const wanted = Math.ceil(imgW / 64) * 64;
      if (wanted !== lastSizes) {
        lastSizes = wanted;
        img.sizes = `${wanted}px`;
        pan.querySelectorAll('source').forEach((s) => {
          (s as HTMLSourceElement).sizes = `${wanted}px`;
        });
      }
      return true;
    };

    const apply = () => {
      raf = 0;
      if (!imgW && !measure()) return;
      const vw = sticky.clientWidth;
      const vh = sticky.clientHeight;
      const rect = scene.getBoundingClientRect();
      if (rect.bottom < -vh || rect.top > window.innerHeight + vh) return; // far off-screen
      const travel = Math.max(1, rect.height - vh);
      const p = clamp(-rect.top / travel, 0, 1);
      const y = -(imgH - vh) * p;
      const x = -(imgW - vw) * (0.5 + (p - 0.5) * 0.3); // gentle sideways drift
      pan.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      sticky.style.setProperty('--ugs-water', smooth(0.6, 0.95, p).toFixed(3));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const remeasure = () => {
      imgW = 0;
      schedule();
    };

    img.addEventListener('load', remeasure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(scene);
    ro.observe(sticky);
    if (img.complete) remeasure();
    schedule();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      img.removeEventListener('load', remeasure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', remeasure);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={sceneRef} className="ugs">
      <div className="ugs-bg" aria-hidden="true">
        <div ref={stickyRef} className="ugs-sticky">
          <div ref={panRef} className="ugs-pan">
            <picture>
              <source type="image/avif" srcSet={srcSet('avif')} sizes="100vw" />
              <source type="image/webp" srcSet={srcSet('webp')} sizes="100vw" />
              <img
                ref={imgRef}
                src="/assets/underground-tall-1280.webp"
                srcSet={srcSet('webp')}
                sizes="100vw"
                alt=""
                decoding="async"
                loading="lazy"
                draggable={false}
              />
            </picture>
          </div>
          <div className="ugs-scrim" />
          <div className="ugs-water">
            <div className="ugs-caustic" />
            <span className="ugs-sparkle ugs-sparkle--1" />
            <span className="ugs-sparkle ugs-sparkle--2" />
            <span className="ugs-sparkle ugs-sparkle--3" />
          </div>
        </div>
      </div>
      <div className="ugs-top-fade" aria-hidden="true" />
      <div className="ugs-bottom-fade" aria-hidden="true" />
      <div className="ugs-content">{children}</div>
    </div>
  );
};
