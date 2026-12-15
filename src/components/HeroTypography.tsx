import React, { useEffect, useMemo, useRef } from 'react';
import { portfolioConfig } from '../config/portfolioConfig';

interface HeroTypographyProps {
  onOpenShowreel: () => void;
}

type Phase = 'idle' | 'hover' | 'settle';

function pickDifferentIndex(length: number, current: number) {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * (length - 1));
  if (next >= current) next += 1;
  return next;
}

export const HeroTypography: React.FC<HeroTypographyProps> = ({ onOpenShowreel }) => {
  const { hero } = portfolioConfig;
  const { headlineFontMotion } = hero;
  const {
    fonts,
    fontScales,
    defaultFont,
    hoverIntervalMinMs,
    hoverIntervalMaxMs,
    crossfadeMs,
    settleDurationMs,
  } = headlineFontMotion;

  const lines = useMemo(
    () => [hero.headlineLine1, hero.headlineLine2],
    [hero.headlineLine1, hero.headlineLine2]
  );

  const defaultFontIndex = useMemo(() => {
    const idx = fonts.indexOf(defaultFont);
    return idx >= 0 ? idx : 0;
  }, [fonts, defaultFont]);

  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const lineStackRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const layerRefs = useRef<(HTMLSpanElement | null)[][]>([[], []]);
  const hoverStartRef = useRef<(() => void) | null>(null);
  const hoverSettleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const headlineEl = headlineRef.current;
    if (!headlineEl || fonts.length === 0) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let cancelled = false;
    let fontsLoaded = false;
    let rafId: number | null = null;
    let phase: Phase = 'idle';
    let settleStartAt = 0;
    let touchBurstTimer: number | null = null;
    const activeLineFonts = [defaultFontIndex, defaultFontIndex];
    const lastSwapAt = [0, 0];
    let nextInterval = [120, 120];

    const setLineFont = (lineIdx: number, fontIdx: number) => {
      const layers = layerRefs.current[lineIdx];
      if (!layers) return;
      layers.forEach((layer, idx) => {
        if (idx !== fontIdx) layer?.removeAttribute('data-active');
      });
      layers[fontIdx]?.setAttribute('data-active', 'true');
      activeLineFonts[lineIdx] = fontIdx;
    };

    const forceAllToDefault = () => {
      for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
        const layers = layerRefs.current[lineIdx] ?? [];
        layers.forEach((layer, idx) => {
          if (idx === defaultFontIndex) layer?.setAttribute('data-active', 'true');
          else layer?.removeAttribute('data-active');
        });
        activeLineFonts[lineIdx] = defaultFontIndex;
      }
    };

    const measureWidestLineBoxes = () => {
      for (let l = 0; l < lines.length; l++) {
        const stack = lineStackRefs.current[l];
        const layers = layerRefs.current[l];
        if (!stack || !layers) continue;

        let maxW = 0;
        let maxH = 0;
        for (let f = 0; f < layers.length; f++) {
          const el = layers[f];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width > maxW) maxW = rect.width;
          if (rect.height > maxH) maxH = rect.height;
        }
        if (maxW > 0) stack.style.setProperty('--line-w', Math.ceil(maxW) + 'px');
        if (maxH > 0) stack.style.setProperty('--line-h', Math.ceil(maxH) + 'px');
      }
    };

    const stopScheduler = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      phase = 'idle';
    };

    const randomHoverInterval = () =>
      hoverIntervalMinMs + Math.random() * Math.max(10, hoverIntervalMaxMs - hoverIntervalMinMs);

    const tick = (now: number) => {
      if (cancelled || document.hidden || motionQuery.matches) {
        stopScheduler();
        return;
      }

      if (phase === 'hover') {
        for (let l = 0; l < lines.length; l++) {
          if (now - lastSwapAt[l] >= nextInterval[l]) {
            setLineFont(l, pickDifferentIndex(fonts.length, activeLineFonts[l]));
            lastSwapAt[l] = now;
            nextInterval[l] = randomHoverInterval();
          }
        }
      } else if (phase === 'settle') {
        const elapsed = now - settleStartAt;
        const progress = Math.min(1, elapsed / Math.max(200, settleDurationMs));

        if (progress >= 1) {
          forceAllToDefault();
          stopScheduler();
          return;
        }

        const decelInterval = 120 + progress * progress * 300;
        for (let l = 0; l < lines.length; l++) {
          if (now - lastSwapAt[l] >= nextInterval[l]) {
            setLineFont(l, pickDifferentIndex(fonts.length, activeLineFonts[l]));
            lastSwapAt[l] = now;
            nextInterval[l] = decelInterval + l * 28;
          }
        }
      }

      if (phase !== 'idle') {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureSchedulerRunning = () => {
      if (rafId === null && phase !== 'idle') {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startHover = () => {
      if (motionQuery.matches || document.hidden) return;
      if (touchBurstTimer !== null) {
        window.clearTimeout(touchBurstTimer);
        touchBurstTimer = null;
      }

      const now = performance.now();
      phase = 'hover';
      for (let l = 0; l < lines.length; l++) {
        setLineFont(l, pickDifferentIndex(fonts.length, activeLineFonts[l]));
        lastSwapAt[l] = now;
        nextInterval[l] = randomHoverInterval();
      }
      ensureSchedulerRunning();
    };

    const startSettle = () => {
      if (motionQuery.matches) {
        forceAllToDefault();
        stopScheduler();
        return;
      }
      if (phase === 'idle') return;
      settleStartAt = performance.now();
      phase = 'settle';
      nextInterval = [120, 145];
      ensureSchedulerRunning();
    };

    hoverStartRef.current = startHover;
    hoverSettleRef.current = startSettle;

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      startHover();
    };

    const handlePointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      startSettle();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      startHover();
      touchBurstTimer = window.setTimeout(() => {
        touchBurstTimer = null;
        startSettle();
      }, 950);
    };

    const handleFocus = () => startHover();
    const handleBlur = () => startSettle();

    const handleVisibilityOrMotion = () => {
      if (document.hidden || motionQuery.matches) {
        if (touchBurstTimer !== null) {
          window.clearTimeout(touchBurstTimer);
          touchBurstTimer = null;
        }
        stopScheduler();
        forceAllToDefault();
      }
    };

    const fontLoads = fonts.flatMap((family) => [
      document.fonts.load('500 48px "' + family + '"'),
      document.fonts.load('600 48px "' + family + '"'),
    ]);

    const timeoutGuard = new Promise((resolve) => {
      window.setTimeout(resolve, 2500);
    });

    Promise.race([
      Promise.allSettled(fontLoads).then(() => document.fonts.ready),
      timeoutGuard,
    ]).then(() => {
      if (cancelled) return;
      fontsLoaded = true;
      measureWidestLineBoxes();
    });

    const ro = new ResizeObserver(() => {
      if (fontsLoaded) measureWidestLineBoxes();
    });
    ro.observe(headlineEl);

    headlineEl.addEventListener('pointerenter', handlePointerEnter);
    headlineEl.addEventListener('pointerleave', handlePointerLeave);
    headlineEl.addEventListener('pointerdown', handlePointerDown);
    headlineEl.addEventListener('focus', handleFocus);
    headlineEl.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityOrMotion);
    motionQuery.addEventListener('change', handleVisibilityOrMotion);

    return () => {
      cancelled = true;
      if (hoverStartRef.current === startHover) hoverStartRef.current = null;
      if (hoverSettleRef.current === startSettle) hoverSettleRef.current = null;
      ro.disconnect();
      if (touchBurstTimer !== null) window.clearTimeout(touchBurstTimer);
      stopScheduler();
      headlineEl.removeEventListener('pointerenter', handlePointerEnter);
      headlineEl.removeEventListener('pointerleave', handlePointerLeave);
      headlineEl.removeEventListener('pointerdown', handlePointerDown);
      headlineEl.removeEventListener('focus', handleFocus);
      headlineEl.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityOrMotion);
      motionQuery.removeEventListener('change', handleVisibilityOrMotion);
    };
  }, [
    defaultFontIndex,
    fonts,
    hoverIntervalMaxMs,
    hoverIntervalMinMs,
    lines.length,
    settleDurationMs,
  ]);

  const fullHeadlineText = hero.headlineLine1 + ' ' + hero.headlineLine2;

  return (
    <div className="hero-typography-layer">
      <div className="hero-lockup">
        <span className="hero-eyebrow-script">{hero.eyebrowScript}</span>
        <h1
          ref={headlineRef}
          className="hero-headline"
          tabIndex={0}
          aria-label={fullHeadlineText}
          onPointerEnter={() => hoverStartRef.current?.()}
          onPointerLeave={() => hoverSettleRef.current?.()}
          onMouseEnter={() => hoverStartRef.current?.()}
          onMouseLeave={() => hoverSettleRef.current?.()}
          onFocus={() => hoverStartRef.current?.()}
          onBlur={() => hoverSettleRef.current?.()}
        >
          {lines.map((lineText, lineIdx) => (
            <span
              key={lineIdx}
              ref={(el) => {
                lineStackRefs.current[lineIdx] = el;
              }}
              className={'hero-line-stack ' + (lineIdx === 1 ? 'hero-line-stack--secondary' : '')}
              style={{ '--crossfade-ms': crossfadeMs + 'ms' } as React.CSSProperties}
              aria-hidden="true"
            >
              {fonts.map((fontFamily, fontIdx) => {
                const scale = fontScales[fontFamily] ?? 1;
                return (
                  <span
                    key={fontFamily}
                    ref={(el) => {
                      if (!layerRefs.current[lineIdx]) layerRefs.current[lineIdx] = [];
                      layerRefs.current[lineIdx][fontIdx] = el;
                    }}
                    className="hero-font-layer"
                    data-active={fontIdx === defaultFontIndex ? 'true' : undefined}
                    style={{
                      fontFamily: '"' + fontFamily + '", Georgia, serif',
                      fontSize: scale + 'em',
                    }}
                  >
                    {lineText}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <p className="hero-tagline">{hero.tagline}</p>

        <div className="hero-actions">
          <a className="hero-action-primary" href="#work">
            <span>{hero.primaryCtaLabel}</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="hero-arrow-icon"><path d="M3 8h9M8 3l5 5-5 5" /></svg>
          </a>
          <button
            type="button"
            className="hero-action-secondary"
            onClick={onOpenShowreel}
          >
            <span>{hero.secondaryCtaLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
