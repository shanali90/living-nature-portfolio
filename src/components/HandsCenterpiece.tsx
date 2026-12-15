import React, { useEffect, useRef } from 'react';
import { portfolioConfig } from '../config/portfolioConfig';
import '../styles/hands.css';

interface HandsCenterpieceProps {
  pointerRef: React.MutableRefObject<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    active: boolean;
    tapPulseAt: number;
    tapX: number;
    tapY: number;
    webglActive: boolean;
  }>;
}

export const HandsCenterpiece: React.FC<HandsCenterpieceProps> = ({ pointerRef }) => {
  const { hands } = portfolioConfig;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const robotImgRef = useRef<HTMLImageElement | null>(null);
  const humanImgRef = useRef<HTMLImageElement | null>(null);
  const robotTapRef = useRef<HTMLDivElement | null>(null);
  const humanTapRef = useRef<HTMLDivElement | null>(null);
  const robotJointGlowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hands.handsEnabled) return;

    const stage = stageRef.current;
    const glow = glowRef.current;
    if (!stage || !glow) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    let rafId: number | null = null;
    let tapTimerId: number | null = null;
    let mirrorTimerId: number | null = null;
    let enterTimerId: number | null = null;

    let lastTapPulseHandled = 0;
    let leanX = 0;
    let leanY = 0;
    let tapLeanBoost = 0;
    let baseTipGapPx = 420;
    let baseTipGapEuclideanPx = 420;
    let baseTipDyPx = 0;
    let handGeom = { offRpx: 0, offHpx: 0, widthRpx: 0, widthHpx: 0 };

    const cssLengthToPx = (raw: string): number => {
      const value = (raw || '').trim();
      const num = parseFloat(value);
      if (!Number.isFinite(num)) return 0;
      if (value.endsWith('vw')) return (num * window.innerWidth) / 100;
      if (value.endsWith('%'))
        return (num * stage.getBoundingClientRect().width) / 100;
      return num;
    };

    const measureHandGeometry = () => {
      const cs = window.getComputedStyle(stage);
      handGeom = {
        offRpx: cssLengthToPx(cs.getPropertyValue('--hand-off-r')),
        widthRpx: cssLengthToPx(cs.getPropertyValue('--hand-w-r')),
        offHpx: cssLengthToPx(cs.getPropertyValue('--hand-off-h')),
        widthHpx: cssLengthToPx(cs.getPropertyValue('--hand-w-h')),
      };
    };

    let glowCenterX = 0;
    let glowCenterY = 0;

    const measureRestTips = () => {
      const rImg = robotImgRef.current;
      const hImg = humanImgRef.current;
      const stageRect = stage.getBoundingClientRect();
      if (!rImg || !hImg || stageRect.width === 0) return;

      const rRect = rImg.getBoundingClientRect();
      const hRect = hImg.getBoundingClientRect();
      // Subtract current CSS var offsets so we measure neutral resting gap
      const rTipX = rRect.left + rRect.width * hands.tipAnchor.robot.x;
      const rTipY = rRect.top + rRect.height * hands.tipAnchor.robot.y;
      const hTipX = hRect.left + hRect.width * hands.tipAnchor.human.x;
      const hTipY = hRect.top + hRect.height * hands.tipAnchor.human.y;

      const currRx = parseFloat(stage.style.getPropertyValue('--robot-x') || '0') || 0;
      const currHx = parseFloat(stage.style.getPropertyValue('--human-x') || '0') || 0;
      const currRy = parseFloat(stage.style.getPropertyValue('--robot-y') || '0') || 0;
      const currHy = parseFloat(stage.style.getPropertyValue('--human-y') || '0') || 0;
      measureHandGeometry();
      const restRTipX = rTipX - currRx;
      const restHTipX = hTipX - currHx;
      const restRTipY = rTipY - currRy;
      const restHTipY = hTipY - currHy;
      baseTipGapPx = restHTipX - restRTipX;
      baseTipDyPx = restHTipY - restRTipY;
      baseTipGapEuclideanPx = Math.hypot(baseTipGapPx, baseTipDyPx);

      glowCenterX = (rTipX + hTipX) * 0.5 - (stageRect.left + stageRect.width * 0.5);
      glowCenterY = (rTipY + hTipY) * 0.5 - (stageRect.top + stageRect.height * 0.5);
    };

    const triggerEntrance = () => {
      if (cancelled) return;
      if (hands.handsEntrance === 'none' || motionQuery.matches) {
        stage.setAttribute('data-entered', 'true');
        glow.setAttribute('data-visible', 'true');
        measureRestTips();
        return;
      }

      enterTimerId = window.setTimeout(() => {
        if (cancelled) return;
        stage.setAttribute('data-entered', 'true');
        glow.setAttribute('data-visible', 'true');
        window.setTimeout(() => {
          if (!cancelled) measureRestTips();
        }, 950);
      }, 60);
    };

    triggerEntrance();
    measureRestTips();
    const ro = new ResizeObserver(measureRestTips);
    ro.observe(stage);
    window.addEventListener('resize', measureRestTips);

    const scheduleTapBurst = () => {
      if (cancelled || motionQuery.matches || document.hidden) return;
      const humanTap = humanTapRef.current;
      const robotTap = robotTapRef.current;
      if (!humanTap || !robotTap) return;

      const taps = 2 + Math.floor(Math.random() * 3); // 2-4 taps
      const singleTapMs = 520 + Math.random() * 240; // 0.52-0.76s per tap
      const keyframesHuman: Keyframe[] = [{ transform: 'rotate(0deg)' }];
      const keyframesRobot: Keyframe[] = [{ transform: 'rotate(0deg)' }];

      for (let t = 0; t < taps; t++) {
        const deg = 1.5 + Math.random() * 1.0; // 1.5-2.5 deg -> ~6-12px fingertip travel
        keyframesHuman.push({ transform: `rotate(${(-deg).toFixed(2)}deg)` });
        keyframesHuman.push({ transform: 'rotate(0.25deg)' });
        keyframesRobot.push({ transform: `rotate(${(deg * 0.94).toFixed(2)}deg)` });
        keyframesRobot.push({ transform: 'rotate(-0.2deg)' });
      }
      keyframesHuman.push({ transform: 'rotate(0deg)' });
      keyframesRobot.push({ transform: 'rotate(0deg)' });

      const totalMs = Math.round(taps * singleTapMs);
      humanTap.animate(keyframesHuman, {
        duration: totalMs,
        easing: 'ease-in-out',
      });

      const mirrorDelay = 150 + Math.random() * 100; // 150-250ms delay
      mirrorTimerId = window.setTimeout(() => {
        if (cancelled || motionQuery.matches || document.hidden) return;
        robotTap.animate(keyframesRobot, {
          duration: Math.round(totalMs * 0.92),
          easing: 'cubic-bezier(0.22, 0.8, 0.28, 1)',
        });
        if (robotJointGlowRef.current) {
          robotJointGlowRef.current.style.setProperty('--robot-joint-pulse', '1');
          window.setTimeout(() => {
            robotJointGlowRef.current?.style.setProperty('--robot-joint-pulse', '0');
          }, Math.round(totalMs * 0.85));
        }
        glow.style.setProperty('--tap-glow', '1');
        window.setTimeout(() => {
          glow.style.setProperty('--tap-glow', '0');
        }, totalMs);
      }, mirrorDelay);

      const nextWait =
        totalMs +
        hands.tapIntervalMinMs +
        Math.random() * Math.max(200, hands.tapIntervalMaxMs - hands.tapIntervalMinMs);
      tapTimerId = window.setTimeout(scheduleTapBurst, nextWait);
    };

    if (!motionQuery.matches) {
      tapTimerId = window.setTimeout(scheduleTapBurst, 2800);
    }

    const startTime = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      if (motionQuery.matches || document.hidden) {
        rafId = null;
        return;
      }

      const elapsed = now - startTime;
      const vw = window.innerWidth;
      const isMobile = vw <= 640;

      const effectiveMinGap = isMobile ? Math.max(28, hands.minGapPx * 0.7) : Math.max(40, hands.minGapPx);
      const effectiveMaxGap = Math.max(effectiveMinGap + 24, hands.maxGapPx);

      // Slow approach & retreat out of phase (7-10s)
      const period = Math.min(10000, Math.max(7000, hands.approachPeriodMs));
      const robotApproach = Math.sin((elapsed / period) * Math.PI * 2) * (isMobile ? 5 : 16);
      const humanApproach =
        Math.sin((elapsed / (period * 1.13)) * Math.PI * 2 + 0.9) * (isMobile ? 5 : 16);

      // Whole-hand float ±8px and rotate ±1.2deg around off-screen elbow
      const robotFloatY = Math.sin((elapsed / 6400) * Math.PI * 2 + 0.4) * (isMobile ? 4 : 8);
      const humanFloatY = Math.sin((elapsed / 7300) * Math.PI * 2 + 2.1) * (isMobile ? 4 : 8);
      const robotRot = Math.sin((elapsed / 8800) * Math.PI * 2) * 1.15;
      const humanRot = Math.sin((elapsed / 9600) * Math.PI * 2 + 1.4) * 1.2;

      // Subtle pointer lean & touch lean-in pulse
      const ptr = pointerRef.current;
      const webglState = String(ptr.webglActive);
      if (stage.dataset.webglActive !== webglState) stage.dataset.webglActive = webglState;
      if (ptr.tapPulseAt > lastTapPulseHandled) {
        lastTapPulseHandled = ptr.tapPulseAt;
        tapLeanBoost = 1;
        glow.style.setProperty('--tap-glow', '1');
        window.setTimeout(() => glow.style.setProperty('--tap-glow', '0'), 620);
      }
      tapLeanBoost *= 0.92;

      const leanAmp = (isMobile ? 3 : 9) * hands.pointerLeanStrength;
      const targetLeanX = ptr.active ? ptr.x * leanAmp : 0;
      const targetLeanY = ptr.active ? ptr.y * (leanAmp * 0.5) : 0;
      leanX += (targetLeanX - leanX) * 0.06;
      leanY += (targetLeanY - leanY) * 0.06;

      const tapInward = tapLeanBoost * (isMobile ? 3 : 9);

      let rX = robotApproach + leanX + tapInward;
      let hX = -humanApproach + leanX - tapInward;

      const outwardLimitPx = Math.max(48, vw * 0.05);
      if (handGeom.widthRpx > 0) {
        const robotMaxInwardPx = handGeom.offRpx - 0.15 * vw - 6;
        if (rX > robotMaxInwardPx) rX = robotMaxInwardPx;
        if (rX < -outwardLimitPx) rX = -outwardLimitPx;
      }
      if (handGeom.widthHpx > 0) {
        const segMarginPx = handGeom.offHpx - (1 - 0.621) * handGeom.widthHpx;
        const humanMaxInwardPx = Math.min(
          handGeom.offHpx - 0.15 * vw - 6,
          segMarginPx - 6
        );
        if (hX < -humanMaxInwardPx) hX = -humanMaxInwardPx;
        if (hX > outwardLimitPx) hX = outwardLimitPx;
      }

      const dyNowPx = baseTipDyPx + (humanFloatY - robotFloatY);
      let currentHorizGapPx = baseTipGapPx - (rX - hX);
      if (currentHorizGapPx > 0) {
        if (currentHorizGapPx < effectiveMinGap) {
          const excess = (effectiveMinGap - currentHorizGapPx) * 0.5;
          rX -= excess;
          hX += excess;
          currentHorizGapPx = baseTipGapPx - (rX - hX);
        }
      } else if (
        Math.abs(dyNowPx) < effectiveMinGap ||
        baseTipGapEuclideanPx < effectiveMinGap
      ) {
        const currentEuclideanPx = Math.hypot(currentHorizGapPx, dyNowPx);
        if (currentEuclideanPx < effectiveMinGap) {
          const requiredAbsHorizPx = Math.sqrt(
            effectiveMinGap * effectiveMinGap - dyNowPx * dyNowPx
          );
          const adjustPx = (currentHorizGapPx + requiredAbsHorizPx) * 0.5;
          rX += adjustPx;
          hX -= adjustPx;
          currentHorizGapPx = baseTipGapPx - (rX - hX);
        }
      }

      const currentGap =
        currentHorizGapPx > 0
          ? Math.max(effectiveMinGap, currentHorizGapPx)
          : Math.max(effectiveMinGap, Math.hypot(currentHorizGapPx, dyNowPx));
      const proximity = Math.max(
        0,
        Math.min(1, 1 - (currentGap - effectiveMinGap) / Math.max(12, effectiveMaxGap - effectiveMinGap))
      );

      const pointerRot = ptr.active ? ptr.x * 0.85 * hands.pointerLeanStrength : 0;

      stage.style.setProperty('--robot-x', `${rX.toFixed(2)}px`);
      stage.style.setProperty('--robot-y', `${(robotFloatY + leanY).toFixed(2)}px`);
      stage.style.setProperty('--robot-rot', `${(robotRot + pointerRot * 0.45).toFixed(2)}deg`);

      stage.style.setProperty('--human-x', `${hX.toFixed(2)}px`);
      stage.style.setProperty('--human-y', `${(humanFloatY + leanY).toFixed(2)}px`);
      stage.style.setProperty('--human-rot', `${(humanRot + pointerRot * 0.45).toFixed(2)}deg`);

      glow.style.setProperty('--gap-proximity', proximity.toFixed(3));
      glow.style.setProperty(
        '--glow-x',
        `${(glowCenterX + (rX + hX) * 0.5).toFixed(2)}px`
      );
      glow.style.setProperty(
        '--glow-y',
        `${(glowCenterY + (robotFloatY + humanFloatY) * 0.5 + leanY).toFixed(2)}px`
      );

      rafId = window.requestAnimationFrame(tick);
    };

    if (!motionQuery.matches) {
      rafId = window.requestAnimationFrame(tick);
    }

    const handleVisibilityOrMotion = () => {
      if (document.hidden || motionQuery.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (tapTimerId !== null) {
          window.clearTimeout(tapTimerId);
          tapTimerId = null;
        }
        if (mirrorTimerId !== null) {
          window.clearTimeout(mirrorTimerId);
          mirrorTimerId = null;
        }
        if (motionQuery.matches) {
          stage.setAttribute('data-entered', 'true');
          glow.setAttribute('data-visible', 'true');
          stage.style.setProperty('--robot-x', '0px');
          stage.style.setProperty('--robot-y', '0px');
          stage.style.setProperty('--robot-rot', '0deg');
          stage.style.setProperty('--human-x', '0px');
          stage.style.setProperty('--human-y', '0px');
          stage.style.setProperty('--human-rot', '0deg');
        }
      } else {
        if (rafId === null) rafId = window.requestAnimationFrame(tick);
        if (tapTimerId === null) tapTimerId = window.setTimeout(scheduleTapBurst, 2200);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrMotion);
    motionQuery.addEventListener('change', handleVisibilityOrMotion);

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener('resize', measureRestTips);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (tapTimerId !== null) window.clearTimeout(tapTimerId);
      if (mirrorTimerId !== null) window.clearTimeout(mirrorTimerId);
      if (enterTimerId !== null) window.clearTimeout(enterTimerId);
      document.removeEventListener('visibilitychange', handleVisibilityOrMotion);
      motionQuery.removeEventListener('change', handleVisibilityOrMotion);
    };
  }, [
    hands.approachPeriodMs,
    hands.handsEnabled,
    hands.handsEntrance,
    hands.maxGapPx,
    hands.minGapPx,
    hands.pointerLeanStrength,
    hands.tapIntervalMaxMs,
    hands.tapIntervalMinMs,
    hands.tipAnchor.human.x,
    hands.tipAnchor.human.y,
    hands.tipAnchor.robot.x,
    hands.tipAnchor.robot.y,
    pointerRef,
  ]);

  if (!hands.handsEnabled) return null;

  return (
    <>
      <div
        ref={stageRef}
        className={`hands-stage hands-stage--entrance-${hands.handsEntrance}`}
        aria-hidden="true"
      >
        {/* Left: Whole Robot Hand + Forearm emerging from left edge */}
        <div className="hand-anchor hand-anchor--robot">
          <div className="hand-entrance hand-entrance--robot">
            <div className="hand-motion hand-motion--robot">
              <div ref={robotTapRef} className="hand-tap-pivot hand-tap-pivot--robot">
                <img
                  ref={robotImgRef}
                  className="hand-whole-img hand-whole-img--robot"
                  src="/assets/hand-robot.webp"
                  alt=""
                  width={3072}
                  height={1299}
                  decoding="async"
                  draggable={false}
                />
                <div ref={robotJointGlowRef} className="robot-joint-glow" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Whole Human Hand + Forearm emerging from right edge */}
        <div className="hand-anchor hand-anchor--human">
          <div className="hand-entrance hand-entrance--human">
            <div className="hand-motion hand-motion--human">
              <div ref={humanTapRef} className="hand-tap-pivot hand-tap-pivot--human">
                <img
                  ref={humanImgRef}
                  className="hand-whole-img hand-whole-img--human"
                  src="/assets/hand-human.webp"
                  alt=""
                  width={3097}
                  height={1084}
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Soft warm glow between fingertips, behind headline (max 0.35 opacity) */}
      <div className="hands-gap-glow-stage" aria-hidden="true">
        <div
          ref={glowRef}
          className="hands-gap-glow"
          style={{ '--glow-intensity': hands.glowIntensity } as React.CSSProperties}
        >
          <div className="hands-gap-glow-core" />
        </div>
      </div>
    </>
  );
};
