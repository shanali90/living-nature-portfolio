import React, { useEffect, useRef } from 'react';
import { BackgroundScene } from './BackgroundScene';
import { CloudLayer } from './CloudLayer';
import { HandsCenterpiece } from './HandsCenterpiece';
import { ButterflyLayer } from './ButterflyLayer';
import { Navigation } from './Navigation';
import { HeroTypography } from './HeroTypography';
import { ScenePointerState } from '../types/scene';


const PARTICLE_POOL_SIZE = 40;

const MEADOW_PETAL_COLORS = ['#fbf7ed', '#df7b97', '#7ca9df', '#f4c73e'];

export const HeroSection: React.FC = () => {
  const stageRef = useRef<HTMLElement | null>(null);
  const trailRef = useRef<HTMLDivElement | null>(null);
  const flareRef = useRef<HTMLDivElement | null>(null);
  const particleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pointerRef = useRef<ScenePointerState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
    tapPulseAt: 0,
    tapX: 0.5,
    tapY: 0.75,
    impulseAt: 0,
    impulseX: 0.5,
    impulseY: 0.75,
    impulseDirX: 1,
    impulseDirY: 0,
    impulseStrength: 1,
    holding: false,
    holdStartedAt: 0,
    skyShift: 0,
    cloudPush: 0,
    scrollVelocity: 0,
    webglActive: false,
    hands: {
      robotTip: { x: 0, y: 0 },
      robotKnuckle1: { x: 0, y: 0 },
      robotKnuckle2: { x: 0, y: 0 },
      humanIndexTip: { x: 0, y: 0 },
      humanKnuckle: { x: 0, y: 0 },
      gapCenter: { x: 0, y: 0 },
      gapDistPx: 0,
      lastTapAt: 0,
      robotJointPulse: 0,
      boneAngles: {
        humanIndex1: 0, humanIndex2: 0, humanIndex3: 0, humanMiddle1: 0,
        robotIndex1: 0, robotIndex2: 0, robotIndex3: 0,
        robotWristY: 0, humanWristY: 0,
      },
    },
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const syncVisibility = () => {
      stage.dataset.hidden = String(document.hidden);
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: fine)');

    let parallaxRafId: number | null = null;
    let interactRafId: number | null = null;
    let impulseRafId: number | null = null;
    let trailFadeTimer: number | null = null;
    let scrollVelocityTimer: number | null = null;
    let lastScrollY = window.scrollY;
    let lastScrollAt = performance.now();

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    let pendingPointer: { x: number; y: number; vx: number; vy: number; isTap: boolean } | null = null;
    let lastRawX = 0;
    let lastRawY = 0;
    let lastRawTime = 0;
    let lastSparkleTime = 0;
    let ringIdx = 0;

    const handleScrollVelocity = () => {
      const now = performance.now();
      const dt = Math.max(8, now - lastScrollAt);
      const nextY = window.scrollY;
      pointerRef.current.scrollVelocity = ((nextY - lastScrollY) / dt) * 16;
      lastScrollY = nextY;
      lastScrollAt = now;
      if (scrollVelocityTimer !== null) window.clearTimeout(scrollVelocityTimer);
      scrollVelocityTimer = window.setTimeout(() => { pointerRef.current.scrollVelocity = 0; }, 140);
    };

    const activeAlertButterflies = new Map<Element, number>();

    const spawnParticle = (
      x: number,
      y: number,
      kind: 'petal' | 'pollen' | 'sparkle',
      petalColor?: string,
      biasDir?: { dirX: number; dirY: number }
    ) => {
      if (motionQuery.matches) return;
      const el = particleRefs.current[ringIdx];
      ringIdx = (ringIdx + 1) % PARTICLE_POOL_SIZE;
      if (!el) return;

      el.getAnimations().forEach((a) => a.cancel());
      el.className = 'meadow-particle meadow-particle--' + kind;
      el.style.backgroundColor = kind === 'petal' ? (petalColor ?? '#fbf7ed') : '';

      let driftX = (Math.random() - 0.5) * (kind === 'petal' ? 64 : 42);
      let riseY = -(24 + Math.random() * (kind === 'petal' ? 48 : 52));
      if (biasDir) {
        driftX += biasDir.dirX * 36;
        riseY += biasDir.dirY * 18;
      }
      const rot = (Math.random() - 0.5) * 140;
      const duration = 800 + Math.random() * 600;
      const startScale = 0.75 + Math.random() * 0.55;

      el.animate(
        [
          {
            transform: 'translate3d(' + x + 'px, ' + y + 'px, 0) scale(' + startScale + ') rotate(0deg)',
            opacity: 0.95,
          },
          {
            transform: 'translate3d(' + (x + driftX * 0.55) + 'px, ' + (y + riseY * 0.55) + 'px, 0) scale(' + (startScale * 1.05) + ') rotate(' + (rot * 0.5) + 'deg)',
            opacity: 0.8,
            offset: 0.5,
          },
          {
            transform: 'translate3d(' + (x + driftX) + 'px, ' + (y + riseY) + 'px, 0) scale(' + (startScale * 0.45) + ') rotate(' + rot + 'deg)',
            opacity: 0,
          },
        ],
        {
          duration,
          easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
          fill: 'forwards',
        }
      );
    };

    const emitMeadowBurst = (
      x: number,
      y: number,
      count = 9,
      biasDir?: { dirX: number; dirY: number }
    ) => {
      const color = MEADOW_PETAL_COLORS[Math.floor(Math.random() * MEADOW_PETAL_COLORS.length)];
      for (let i = 0; i < count; i++) {
        const roll = Math.random();
        const kind = roll < 0.45 ? 'petal' : roll < 0.8 ? 'pollen' : 'sparkle';
        spawnParticle(
          x + (Math.random() - 0.5) * 16,
          y + (Math.random() - 0.5) * 12,
          kind,
          color,
          biasDir
        );
      }
    };

    const resetButterfly = (wrap: Element) => {
      wrap.removeAttribute('data-alert');
      const escapeEl = wrap.querySelector('.butterfly-escape-wrap') as HTMLElement | null;
      if (escapeEl) {
        escapeEl.style.setProperty('--escape-x', '0px');
        escapeEl.style.setProperty('--escape-y', '0px');
        escapeEl.style.setProperty('--escape-rot', '0deg');
      }
      const tid = activeAlertButterflies.get(wrap);
      if (tid !== undefined) {
        window.clearTimeout(tid);
        activeAlertButterflies.delete(wrap);
      }
    };

    const tickParallax = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      stage.style.setProperty('--px', currentX.toFixed(4));
      stage.style.setProperty('--py', currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.0008 || Math.abs(targetY - currentY) > 0.0008) {
        parallaxRafId = window.requestAnimationFrame(tickParallax);
      } else {
        parallaxRafId = null;
      }
    };

    const scheduleParallax = () => {
      if (parallaxRafId === null) {
        parallaxRafId = window.requestAnimationFrame(tickParallax);
      }
    };

    const processInteraction = () => {
      interactRafId = null;
      if (motionQuery.matches || !pendingPointer) return;

      const { x, y, vx, vy, isTap } = pendingPointer;
      pendingPointer = null;

      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width === 0 || stageRect.height === 0) return;

      const relX = x - stageRect.left;
      const relY = y - stageRect.top;
      const now = performance.now();
      const speed = Math.hypot(vx, vy);
      const inMeadow = relY >= stageRect.height * 0.5;

      const trail = trailRef.current;
      if (trail) {
        if (inMeadow) {
          trail.style.transform = 'translate3d(' + relX + 'px, ' + relY + 'px, 0)';
          trail.style.opacity = isTap || speed > 10 ? '1' : '0.82';
          if (trailFadeTimer !== null) window.clearTimeout(trailFadeTimer);
          trailFadeTimer = window.setTimeout(() => {
            if (trailRef.current) trailRef.current.style.opacity = '0';
          }, 180);

          if (!isTap && now - lastSparkleTime > 75 && speed > 1.5) {
            lastSparkleTime = now;
            spawnParticle(relX, relY, Math.random() < 0.6 ? 'sparkle' : 'pollen');
          }
          if (isTap) {
            const tapCount = 12 + Math.floor(Math.random() * 9);
            emitMeadowBurst(relX, relY, tapCount, {
              dirX: pointerRef.current.impulseDirX,
              dirY: pointerRef.current.impulseDirY,
            });
          }
        } else {
          trail.style.opacity = '0';
        }
      }

      const butterflyWraps = document.querySelectorAll('.butterfly-parallax-wrap');
      const fleeRadius = isTap ? 240 : 145;
      const tapAwayScale = isTap ? 1.3 : 1;
      butterflyWraps.forEach((wrap) => {
        if (window.getComputedStyle(wrap).display === 'none') return;
        const anchor = wrap.querySelector('.butterfly-flight-anchor');
        if (!anchor) return;

        const rect = anchor.getBoundingClientRect();
        const dx = rect.left - x;
        const dy = rect.top - y;
        const dist = Math.hypot(dx, dy);

        if (dist < fleeRadius) {
          const safeDist = Math.max(12, dist);
          const factor = 1 - dist / fleeRadius;
          const awayX = ((dx / safeDist) * (72 + factor * 48) + vx * 0.5) * tapAwayScale;
          const awayY =
            ((dy / safeDist) * (54 + factor * 34) - (22 + factor * 18) + vy * 0.25) *
            tapAwayScale;
          const rot = Math.max(-24, Math.min(24, (awayX > 0 ? 1 : -1) * (12 + factor * 12)));

          wrap.setAttribute('data-alert', 'true');
          const escapeEl = wrap.querySelector('.butterfly-escape-wrap') as HTMLElement | null;
          if (escapeEl) {
            escapeEl.style.setProperty('--escape-x', awayX.toFixed(1) + 'px');
            escapeEl.style.setProperty('--escape-y', awayY.toFixed(1) + 'px');
            escapeEl.style.setProperty('--escape-rot', rot.toFixed(1) + 'deg');
          }

          const existingTimer = activeAlertButterflies.get(wrap);
          if (existingTimer !== undefined) window.clearTimeout(existingTimer);
          const tid = window.setTimeout(() => resetButterfly(wrap), 950);
          activeAlertButterflies.set(wrap, tid);
        }
      });
    };

    const scheduleInteraction = (x: number, y: number, vx: number, vy: number, isTap: boolean) => {
      pendingPointer = { x, y, vx, vy, isTap };
      if (interactRafId === null) {
        interactRafId = window.requestAnimationFrame(processInteraction);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (motionQuery.matches) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const now = performance.now();
      const dt = Math.max(8, now - (lastRawTime || now - 16));
      const vx = lastRawTime ? ((event.clientX - lastRawX) / dt) * 16 : 0;
      const vy = lastRawTime ? ((event.clientY - lastRawY) / dt) * 16 : 0;
      lastRawX = event.clientX;
      lastRawY = event.clientY;
      lastRawTime = now;

      if (pointerQuery.matches) {
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        targetX = Math.max(-1, Math.min(1, nx));
        targetY = Math.max(-1, Math.min(1, ny));
        pointerRef.current.x = targetX;
        pointerRef.current.y = targetY;
        pointerRef.current.vx = vx;
        pointerRef.current.vy = vy;
        pointerRef.current.active = true;
        scheduleParallax();
      }

      scheduleInteraction(event.clientX, event.clientY, vx, vy, false);
    };

    const tickImpulseDecay = () => {
      const ptr = pointerRef.current;
      const now = performance.now();
      const age = ptr.impulseAt > 0 ? (now - ptr.impulseAt) / 1000 : 0;
      const decay = Math.exp(-age * 2.1);
      const cloudPush = ptr.impulseDirX * 30 * ptr.impulseStrength * decay;
      const skyShiftPx = ptr.impulseDirX * 6 * ptr.impulseStrength * decay;
      stage.style.setProperty('--cloud-push', cloudPush.toFixed(1) + 'px');
      stage.style.setProperty('--sky-shift', skyShiftPx.toFixed(1) + 'px');
      ptr.skyShift = skyShiftPx;
      if (age > 1.4 && !ptr.holding) {
        impulseRafId = null;
        stage.style.setProperty('--cloud-push', '0.0px');
        stage.style.setProperty('--sky-shift', '0.0px');
        ptr.skyShift = 0;
        return;
      }
      impulseRafId = window.requestAnimationFrame(tickImpulseDecay);
    };

    const startImpulseDecay = () => {
      if (impulseRafId === null) {
        impulseRafId = window.requestAnimationFrame(tickImpulseDecay);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (motionQuery.matches) return;
      const rect = stage.getBoundingClientRect();
      const now = performance.now();
      let uvX = 0.5;
      let uvY = 0.75;
      let relX = 0;
      let relY = 0;
      if (rect.width > 0 && rect.height > 0) {
        uvX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        uvY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        relX = event.clientX - rect.left;
        relY = event.clientY - rect.top;
      }
      const rawDirX = uvX - 0.5;
      const rawDirY = uvY - 0.5;
      const rawLen = Math.hypot(rawDirX, rawDirY);
      const dirX = rawLen < 0.08 ? (Math.random() < 0.5 ? -1 : 1) : rawDirX / rawLen;
      const dirY = rawLen < 0.08 ? 0 : rawDirY / rawLen;
      const strength = 0.85 + Math.random() * 0.35;
      pointerRef.current.tapX = uvX;
      pointerRef.current.tapY = uvY;
      pointerRef.current.tapPulseAt = now;
      pointerRef.current.impulseAt = now;
      pointerRef.current.impulseX = uvX;
      pointerRef.current.impulseY = uvY;
      pointerRef.current.impulseDirX = dirX;
      pointerRef.current.impulseDirY = dirY;
      pointerRef.current.impulseStrength = strength;
      pointerRef.current.holding = true;
      pointerRef.current.holdStartedAt = now;
      startImpulseDecay();
      const flare = flareRef.current;
      if (flare && rect.width > 0 && rect.height > 0) {
        flare.style.transform = 'translate3d(' + relX + 'px, ' + relY + 'px, 0)';
        flare.getAnimations().forEach((a) => a.cancel());
        flare.animate(
          [
            {
              transform: 'translate3d(' + relX + 'px, ' + relY + 'px, 0) scale(0.25)',
              opacity: 0.95,
            },
            {
              transform: 'translate3d(' + relX + 'px, ' + relY + 'px, 0) scale(2.8)',
              opacity: 0,
            },
          ],
          { duration: 850, easing: 'ease-out', fill: 'forwards' }
        );
      }
      scheduleInteraction(event.clientX, event.clientY, 0, -4, true);
    };

    const handlePointerUp = () => {
      pointerRef.current.holding = false;
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      pointerRef.current.holding = false;
      pointerRef.current.active = false;
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      pointerRef.current.vx = 0;
      pointerRef.current.vy = 0;
      scheduleParallax();
      if (trailRef.current) trailRef.current.style.opacity = '0';
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        if (parallaxRafId !== null) {
          window.cancelAnimationFrame(parallaxRafId);
          parallaxRafId = null;
        }
        if (interactRafId !== null) {
          window.cancelAnimationFrame(interactRafId);
          interactRafId = null;
        }
        if (impulseRafId !== null) {
          window.cancelAnimationFrame(impulseRafId);
          impulseRafId = null;
        }
        pointerRef.current.holding = false;
        pointerRef.current.skyShift = 0;
        stage.style.setProperty('--cloud-push', '0.0px');
        stage.style.setProperty('--sky-shift', '0.0px');
        currentX = 0;
        currentY = 0;
        targetX = 0;
        targetY = 0;
        stage.style.setProperty('--px', '0');
        stage.style.setProperty('--py', '0');
        activeAlertButterflies.forEach((_, wrap) => resetButterfly(wrap));
        if (trailRef.current) trailRef.current.style.opacity = '0';
      }
    };

    stage.addEventListener('pointermove', handlePointerMove, { passive: true });
    stage.addEventListener('pointerdown', handlePointerDown, { passive: true });
    stage.addEventListener('pointerup', handlePointerUp, { passive: true });
    stage.addEventListener('pointercancel', handlePointerUp, { passive: true });
    stage.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('scroll', handleScrollVelocity, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (parallaxRafId !== null) window.cancelAnimationFrame(parallaxRafId);
      if (interactRafId !== null) window.cancelAnimationFrame(interactRafId);
      if (impulseRafId !== null) window.cancelAnimationFrame(impulseRafId);
      if (trailFadeTimer !== null) window.clearTimeout(trailFadeTimer);
      if (scrollVelocityTimer !== null) window.clearTimeout(scrollVelocityTimer);
      activeAlertButterflies.forEach((tid) => window.clearTimeout(tid));
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerdown', handlePointerDown);
      stage.removeEventListener('pointerup', handlePointerUp);
      stage.removeEventListener('pointercancel', handlePointerUp);
      stage.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScrollVelocity);
      motionQuery.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  return (
    <section
      id="top"
      ref={stageRef}
      className="hero-stage"
      aria-label="Living summer meadow portfolio hero"
    >
      <BackgroundScene pointerRef={pointerRef} />
      <CloudLayer />
      <HandsCenterpiece pointerRef={pointerRef} />

      <div ref={trailRef} className="meadow-light-trail" aria-hidden="true" />
      <div ref={flareRef} className="click-flare" aria-hidden="true" />
      <div className="meadow-particle-layer" aria-hidden="true">
        {Array.from({ length: PARTICLE_POOL_SIZE }).map((_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              particleRefs.current[idx] = el;
            }}
            className="meadow-particle"
          />
        ))}
      </div>
      <div className="ambient-seed-layer" aria-hidden="true">
        {Array.from({ length: 22 }).map((_, idx) => (
          <span
            key={idx}
            className={idx % 4 === 0 ? 'ambient-seed ambient-seed--leaf' : 'ambient-seed'}
            style={{
              left: `${(idx * 47 + 9) % 100}%`,
              top: `${(idx * 31 + 13) % 82}%`,
              '--seed-x': `${((idx * 19) % 61) - 30}px`,
              '--seed-y': `${-24 - ((idx * 17) % 62)}px`,
              '--seed-duration': `${9 + (idx % 7) * 1.7}s`,
              '--seed-delay': `${-((idx * 13) % 19)}s`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      <ButterflyLayer pointerRef={pointerRef} />
      <Navigation />
      <HeroTypography />

      <a className="hero-scroll-whisper" href="#projects" aria-label="Scroll to selected projects">
        <span>Selected projects</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="hero-arrow-icon"><path d="M3 8h9M8 3l5 5-5 5" /></svg>
      </a>
    </section>
  );
};
