import React, { useEffect, useRef } from 'react';
import '../styles/butterflies.css';

interface ButterflyFlightSpec {
  spriteId: string;
  spriteW: number;
  spriteH: number;
  axisFrac: number;
  sizePx: number;
  flightDurationMs: number;
  initialProgress: number;
  flapCycleSec: string;
  flapDelaySec: string;
  bobDurationSec: string;
  parallaxX: string;
  parallaxY: string;
  mobileHide?: boolean;
  cx: number;
  cy: number;
  ax1: number;
  ax2: number;
  ax3: number;
  ay1: number;
  ay2: number;
  ay3: number;
  px1: number;
  px2: number;
  py1: number;
  py2: number;
  baseScale: number;
  scaleSwing: number;
  scalePhase: number;
  baseTiltOffset: number;
  warpA: number;
  warpK: number;
  warpPhase: number;
}

const BUTTERFLIES: ButterflyFlightSpec[] = [
  {
    spriteId: 'bf-large-g',
    spriteW: 220,
    spriteH: 163,
    axisFrac: 0.5,
    sizePx: 60,
    flightDurationMs: 18600,
    initialProgress: 0.14,
    flapCycleSec: '2.7s',
    flapDelaySec: '-0.4s',
    bobDurationSec: '3.4s',
    parallaxX: '-22px',
    parallaxY: '-14px',
    cx: 22,
    cy: 58,
    ax1: 11,
    ax2: 3.6,
    ax3: 1.4,
    ay1: 7.5,
    ay2: 2.8,
    ay3: 1.2,
    px1: 0.4,
    px2: 1.9,
    py1: 1.1,
    py2: 2.7,
    baseScale: 0.98,
    scaleSwing: 0.12,
    scalePhase: 0.6,
    baseTiltOffset: -8,
    warpA: 0.65,
    warpK: 2,
    warpPhase: 0.5,
  },
  {
    spriteId: 'bf-low-h',
    spriteW: 220,
    spriteH: 291,
    axisFrac: 0.5,
    sizePx: 52,
    flightDurationMs: 14200,
    initialProgress: 0.78,
    flapCycleSec: '2.5s',
    flapDelaySec: '-1.6s',
    bobDurationSec: '3s',
    parallaxX: '-17px',
    parallaxY: '-10px',
    cx: 24,
    cy: 71,
    ax1: 9.5,
    ax2: 3.1,
    ax3: 1.1,
    ay1: 5.2,
    ay2: 1.9,
    ay3: 0.8,
    px1: 1.4,
    px2: 4.1,
    py1: 2.8,
    py2: 0.9,
    baseScale: 0.88,
    scaleSwing: 0.11,
    scalePhase: 1.5,
    baseTiltOffset: 12,
    warpA: 0.7,
    warpK: 2,
    warpPhase: 2.4,
  },
  {
    spriteId: 'bf-sky-a',
    spriteW: 220,
    spriteH: 205,
    axisFrac: 0.48,
    sizePx: 46,
    flightDurationMs: 15800,
    initialProgress: 0.56,
    flapCycleSec: '2.9s',
    flapDelaySec: '-2.2s',
    bobDurationSec: '3.8s',
    parallaxX: '-19px',
    parallaxY: '-11px',
    cx: 77,
    cy: 57,
    ax1: 11,
    ax2: 3.8,
    ax3: 1.4,
    ay1: 8.5,
    ay2: 3,
    ay3: 1.2,
    px1: 2.1,
    px2: 0.7,
    py1: 3.3,
    py2: 1.4,
    baseScale: 0.94,
    scaleSwing: 0.14,
    scalePhase: 2.2,
    baseTiltOffset: 10,
    warpA: 0.6,
    warpK: 2,
    warpPhase: 4,
  },
  {
    spriteId: 'bf-sky-c',
    spriteW: 220,
    spriteH: 277,
    axisFrac: 0.48,
    sizePx: 44,
    flightDurationMs: 22400,
    initialProgress: 0.34,
    flapCycleSec: '2.6s',
    flapDelaySec: '-1.1s',
    bobDurationSec: '4s',
    parallaxX: '-13px',
    parallaxY: '-8px',
    cx: 79,
    cy: 52,
    ax1: 8.5,
    ax2: 2.9,
    ax3: 1.1,
    ay1: 5.5,
    ay2: 2.1,
    ay3: 0.9,
    px1: 4.2,
    px2: 2.8,
    py1: 0.5,
    py2: 3.9,
    baseScale: 0.86,
    scaleSwing: 0.12,
    scalePhase: 4,
    baseTiltOffset: -6,
    warpA: 0.68,
    warpK: 2,
    warpPhase: 1.2,
  },
  {
    spriteId: 'bf-mid-e',
    spriteW: 220,
    spriteH: 179,
    axisFrac: 0.38,
    sizePx: 42,
    flightDurationMs: 24200,
    initialProgress: 0.63,
    flapCycleSec: '2.8s',
    flapDelaySec: '-0.9s',
    bobDurationSec: '3.3s',
    parallaxX: '-9px',
    parallaxY: '-6px',
    mobileHide: true,
    cx: 53,
    cy: 58,
    ax1: 14,
    ax2: 4.6,
    ax3: 1.6,
    ay1: 4.8,
    ay2: 1.9,
    ay3: 0.8,
    px1: 3.6,
    px2: 1.1,
    py1: 1.9,
    py2: 4.6,
    baseScale: 0.78,
    scaleSwing: 0.1,
    scalePhase: 3.1,
    baseTiltOffset: -4,
    warpA: 0.58,
    warpK: 2,
    warpPhase: 5.3,
  },
  {
    spriteId: 'bf-sky-b',
    spriteW: 220,
    spriteH: 172,
    axisFrac: 0.51,
    sizePx: 40,
    flightDurationMs: 19800,
    initialProgress: 0.08,
    flapCycleSec: '2.4s',
    flapDelaySec: '-1.9s',
    bobDurationSec: '2.8s',
    parallaxX: '-16px',
    parallaxY: '-9px',
    mobileHide: true,
    cx: 38,
    cy: 36,
    ax1: 10.5,
    ax2: 3.4,
    ax3: 1.3,
    ay1: 5.8,
    ay2: 2.4,
    ay3: 1,
    px1: 5,
    px2: 3.2,
    py1: 2.2,
    py2: 0.6,
    baseScale: 0.9,
    scaleSwing: 0.12,
    scalePhase: 5.1,
    baseTiltOffset: 6,
    warpA: 0.72,
    warpK: 2,
    warpPhase: 3.1,
  },
  {
    spriteId: 'bf-sky-d',
    spriteW: 220,
    spriteH: 158,
    axisFrac: 0.46,
    sizePx: 38,
    flightDurationMs: 21200,
    initialProgress: 0.42,
    flapCycleSec: '3s',
    flapDelaySec: '-2.6s',
    bobDurationSec: '3.9s',
    parallaxX: '-12px',
    parallaxY: '-7px',
    mobileHide: true,
    cx: 62,
    cy: 40,
    ax1: 9,
    ax2: 3,
    ax3: 1.2,
    ay1: 6.2,
    ay2: 2.3,
    ay3: 0.9,
    px1: 1,
    px2: 5.4,
    py1: 4.8,
    py2: 2,
    baseScale: 0.92,
    scaleSwing: 0.13,
    scalePhase: 1.9,
    baseTiltOffset: -10,
    warpA: 0.62,
    warpK: 2,
    warpPhase: 0.9,
  },
  {
    spriteId: 'bf-extra-i',
    spriteW: 220,
    spriteH: 145,
    axisFrac: 0.5,
    sizePx: 34,
    flightDurationMs: 17600,
    initialProgress: 0.89,
    flapCycleSec: '2.5s',
    flapDelaySec: '-1.4s',
    bobDurationSec: '2.6s',
    parallaxX: '-15px',
    parallaxY: '-8px',
    mobileHide: true,
    cx: 66,
    cy: 68,
    ax1: 10,
    ax2: 3.5,
    ax3: 1.3,
    ay1: 5,
    ay2: 2,
    ay3: 0.9,
    px1: 3,
    px2: 1.6,
    py1: 0.9,
    py2: 3.4,
    baseScale: 0.86,
    scaleSwing: 0.11,
    scalePhase: 3.8,
    baseTiltOffset: 8,
    warpA: 0.66,
    warpK: 2,
    warpPhase: 2.9,
  },
];

function samplePosition(spec: ButterflyFlightSpec, t: number) {
  const theta = t * Math.PI * 2;
  const x =
    spec.cx +
    spec.ax1 * Math.cos(theta + spec.px1) +
    spec.ax2 * Math.sin(2 * theta + spec.px2) +
    spec.ax3 * Math.cos(3 * theta - spec.px1);

  const y =
    spec.cy +
    spec.ay1 * Math.sin(theta + spec.py1) +
    spec.ay2 * Math.cos(2 * theta + spec.py2) +
    spec.ay3 * Math.sin(3 * theta - spec.py1);

  const scale = spec.baseScale + spec.scaleSwing * Math.sin(theta + spec.scalePhase);
  return { x, y, scale };
}

function warpTime(spec: ButterflyFlightSpec, t: number) {
  return (
    t +
    (spec.warpA * Math.sin(2 * Math.PI * spec.warpK * t + spec.warpPhase)) /
      (2 * Math.PI * spec.warpK)
  );
}

function buildFlightKeyframes(spec: ButterflyFlightSpec): Keyframe[] {
  const steps = 64;
  const dt = 1 / steps;
  const keyframes: Keyframe[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const prev = samplePosition(spec, warpTime(spec, t - dt * 0.5));
    const curr = samplePosition(spec, warpTime(spec, t));
    const next = samplePosition(spec, warpTime(spec, t + dt * 0.5));

    const dx = next.x - prev.x;
    const dy = next.y - prev.y;

    const bankDeg = Math.max(-22, Math.min(22, dx * 7.5 + dy * 3.0 + spec.baseTiltOffset));
    const yawDeg = Math.max(-16, Math.min(16, dx * 6.0));

    keyframes.push({
      transform: `translate3d(${curr.x.toFixed(3)}vw, ${curr.y.toFixed(3)}vh, 0) rotate(${bankDeg.toFixed(2)}deg) rotateY(${yawDeg.toFixed(2)}deg) scale(${curr.scale.toFixed(3)})`,
    });
  }

  return keyframes;
}

export const ButterflyLayer: React.FC = () => {
  const anchorRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations: Animation[] = [];

    const setupFlights = () => {
      animations.forEach((anim) => anim.cancel());
      animations.length = 0;

      BUTTERFLIES.forEach((spec) => {
        const el = anchorRefs.current[spec.spriteId];
        if (!el) return;

        const keyframes = buildFlightKeyframes(spec);
        if (mediaQuery.matches) {
          const restFrame = keyframes[Math.floor(keyframes.length * spec.initialProgress)];
          if (restFrame && typeof restFrame.transform === 'string') {
            el.style.transform = restFrame.transform;
          }
          return;
        }

        el.style.transform = '';
        const anim = el.animate(keyframes, {
          duration: spec.flightDurationMs,
          iterations: Infinity,
          easing: 'linear',
        });
        anim.currentTime = spec.flightDurationMs * spec.initialProgress;
        animations.push(anim);
      });
    };

    setupFlights();
    mediaQuery.addEventListener('change', setupFlights);

    return () => {
      mediaQuery.removeEventListener('change', setupFlights);
      animations.forEach((anim) => anim.cancel());
    };
  }, []);

  return (
    <div className="butterfly-stage" aria-hidden="true">
      {BUTTERFLIES.map((spec) => (
        <div
          key={spec.spriteId}
          className="butterfly-parallax-wrap"
          data-bf-id={spec.spriteId}
          data-mobile-hide={spec.mobileHide ? 'true' : undefined}
          style={
            {
              '--bf-parallax': spec.parallaxX,
              '--bf-parallax-y': spec.parallaxY,
            } as React.CSSProperties
          }
        >
          <div className="butterfly-escape-wrap">
            <div
              ref={(node) => {
                anchorRefs.current[spec.spriteId] = node;
              }}
              className="butterfly-flight-anchor"
            >
              <div
                className="butterfly-bob"
                style={
                  {
                    '--bf-size': `${spec.sizePx}px`,
                    '--bob-duration': spec.bobDurationSec,
                    '--bob-delay': spec.flapDelaySec,
                    '--flap-cycle': spec.flapCycleSec,
                    '--flap-delay': spec.flapDelaySec,
                    aspectRatio: `${spec.spriteW}/${spec.spriteH}`,
                  } as React.CSSProperties
                }
              >
                <img
                  className="butterfly-wing-left"
                  src={`/assets/butterflies/${spec.spriteId}-left.webp`}
                  alt=""
                  draggable={false}
                  style={{
                    transformOrigin: `${Number((spec.axisFrac * 100).toFixed(2))}% 50%`,
                  }}
                />
                <img
                  className="butterfly-wing-right"
                  src={`/assets/butterflies/${spec.spriteId}-right.webp`}
                  alt=""
                  draggable={false}
                  style={{
                    transformOrigin: `${Number((spec.axisFrac * 100).toFixed(2))}% 50%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
