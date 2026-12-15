import { HAND_SKELETONS, HandBoneSpec } from '../config/handSkeletons';
import { HandLiveState } from '../types/scene';

export interface HandMeshData {
  width: number;
  height: number;
  vertexCount: number;
  triangleCount: number;
  positions: number[];
  boneIndices: number[];
  boneWeights: number[];
  indices: number[];
}

export interface HandPlacement {
  xPx: number;
  yPx: number;
  wPx: number;
  hPx: number;
  baseAngleRad: number;
}

export interface TapBurstState {
  burstActive: boolean;
  burstStartAt: number;
  burstCount: number;
  tapDurationMs: number;
  tapGapMs: number;
  nextBurstAt: number;
  curlPeakDeg: number;
}

function easeInOutSine(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t)));
}

function humanTapCurve(u: number): number {
  if (u <= 0 || u >= 1) return 0;
  // Ease-in-out curl down then return with subtle overshoot
  if (u < 0.45) {
    const t = u / 0.45;
    return easeInOutSine(t);
  }
  const t = (u - 0.45) / 0.55;
  const ret = 1 - easeInOutSine(t);
  const overshoot = -0.14 * Math.sin(Math.PI * t) * (1 - t);
  return ret + overshoot;
}

function robotServoCurve(u: number): number {
  if (u <= 0 || u >= 1) return 0;
  // Quick start, tiny hold at peak, soft settle
  if (u < 0.34) {
    const t = u / 0.34;
    return 1 - Math.pow(1 - t, 2.4);
  }
  if (u < 0.48) {
    return 1.02;
  }
  const t = (u - 0.48) / 0.52;
  return 1.02 * (1 - easeInOutSine(t));
}

function sampleBurstCurl(
  now: number,
  state: TapBurstState,
  delayMs: number,
  curveFn: (u: number) => number
): number {
  if (!state.burstActive) return 0;
  const elapsed = now - state.burstStartAt - delayMs;
  if (elapsed < 0) return 0;
  const stride = state.tapDurationMs + state.tapGapMs;
  const tapIdx = Math.floor(elapsed / stride);
  if (tapIdx >= state.burstCount) return 0;
  const localT = elapsed - tapIdx * stride;
  if (localT > state.tapDurationMs) return 0;
  return curveFn(localT / state.tapDurationMs);
}

export function computeHandPlacements(
  vw: number,
  vh: number,
  humanAspect: number,
  robotAspect: number,
  leanX: number,
  leanY: number,
  approachT: number,
  breathTimeSec: number,
  minGapPx: number
): { robot: HandPlacement; human: HandPlacement } {
  const isMobile = vw <= 640;
  const isTablet = vw > 640 && vw <= 1024;

  // Balance visual weight & ensure forearm cut ends stay >= 15vw beyond viewport
  const robotW = isMobile ? vw * 0.64 : isTablet ? vw * 0.50 : vw * 0.50;
  const humanW = isMobile ? vw * 0.72 : isTablet ? vw * 0.54 : vw * 0.54;

  const robotH = robotW / Math.max(0.5, robotAspect);
  const humanH = humanW / Math.max(0.5, humanAspect);

  // Off-screen forearm anchor >= 16vw outside viewport in all states
  const robotBaseOff = isMobile ? vw * 0.17 : vw * 0.18;
  const humanBaseOff = isMobile ? vw * 0.22 : vw * 0.22;

  const breathR = Math.sin(breathTimeSec * ((2 * Math.PI) / 11.4)) * 5.5;
  const breathH = Math.sin(breathTimeSec * ((2 * Math.PI) / 12.6) + 1.1) * 5.5;

  const travel = isMobile ? 6 : isTablet ? 14 : 22;
  let shiftR = approachT * travel + leanX * (isMobile ? 4 : 12);
  let shiftH = -approachT * travel + leanX * (isMobile ? 4 : 12);

  // Clamp so cut forearm ends NEVER come closer than 15vw to viewport edge
  const minOff = vw * 0.15;
  shiftR = Math.min(shiftR, robotBaseOff - minOff);
  shiftH = Math.max(shiftH, -(humanBaseOff - minOff));

  let robotX = -robotBaseOff + shiftR;
  let humanX = vw + humanBaseOff - humanW + shiftH;

  // Enforce minimum fingertip gap horizontally on desktop/tablet
  if (!isMobile) {
    const rTipApprox = robotX + robotW * 0.985;
    const hTipApprox = humanX + humanW * 0.015;
    const gap = hTipApprox - rTipApprox;
    if (gap < minGapPx) {
      const push = (minGapPx - gap) * 0.5;
      robotX -= push;
      humanX += push;
    }
  }

  // Sky-zone vertical placement above hill crest (62-68% vh), keeping clear of tagline/buttons
  // Symmetric entry angles: ~ -10deg robot, +10deg human (mirroring upward into sky center)
  const robotAngle = (-7.5 * Math.PI) / 180;
  const humanAngle = (7.5 * Math.PI) / 180;

  let robotY: number;
  let humanY: number;
  if (isMobile) {
    // Stacked cleanly above the headline on mobile
    robotY = vh * 0.12 + breathR + leanY * 4;
    humanY = vh * 0.15 + breathH + leanY * 4;
  } else if (isTablet) {
    robotY = vh * 0.30 - robotH * 0.5 + breathR + leanY * 6;
    humanY = vh * 0.33 - humanH * 0.5 + breathH + leanY * 6;
  } else {
    // Align fingertips horizontally within +-3vh around center sky axis (~36% vh)
    robotY = vh * 0.36 - robotH * 0.62 + breathR + leanY * 7;
    humanY = vh * 0.36 - humanH * 0.22 + breathH + leanY * 7;
  }

  return {
    robot: { xPx: robotX, yPx: robotY, wPx: robotW, hPx: robotH, baseAngleRad: robotAngle },
    human: { xPx: humanX, yPx: humanY, wPx: humanW, hPx: humanH, baseAngleRad: humanAngle },
  };
}

export function solveBoneMatrices(
  side: 'human' | 'robot',
  nowMs: number,
  burst: TapBurstState,
  aspect: number
): {
  matRows0: Float32Array;
  matRows1: Float32Array;
  jointAnglesDeg: Record<string, number>;
  transformPoint: (nx: number, ny: number, boneIdx: number) => { x: number; y: number };
} {
  const bones: HandBoneSpec[] = HAND_SKELETONS[side];
  const count = bones.length;
  const tSec = nowMs * 0.001;
  const dir = side === 'human' ? 1 : -1;

  // Compute local rotation (radians) per bone
  const localAngles = new Float32Array(count);
  const jointAnglesDeg: Record<string, number> = {};

  // Tap curls
  const indexCurl =
    side === 'human'
      ? sampleBurstCurl(nowMs, burst, 0, humanTapCurve) * (burst.curlPeakDeg * Math.PI) / 180
      : sampleBurstCurl(nowMs, burst, 185, robotServoCurve) * (burst.curlPeakDeg * 0.85 * Math.PI) / 180;

  const midCurl =
    side === 'human'
      ? sampleBurstCurl(nowMs, burst, 55, humanTapCurve) * (burst.curlPeakDeg * 0.28 * Math.PI) / 180
      : sampleBurstCurl(nowMs, burst, 235, robotServoCurve) * (burst.curlPeakDeg * 0.24 * Math.PI) / 180;

  const ringCurl =
    side === 'human'
      ? sampleBurstCurl(nowMs, burst, 95, humanTapCurve) * (burst.curlPeakDeg * 0.18 * Math.PI) / 180
      : 0;

  for (let i = 0; i < count; i++) {
    const b = bones[i];
    if (i === 0) {
      localAngles[i] = 0;
      continue;
    }
    // Continuous multi-frequency micro-rotations (+-1 to 2.5 deg) per finger, never in sync
    const prime = 0.53 + i * 0.19;
    const microDeg =
      1.6 * Math.sin(tSec * prime + i * 1.7) +
      0.8 * Math.cos(tSec * (prime * 1.43) + i * 0.9);
    let ang = (microDeg * Math.PI) / 180;

    if (b.finger === 'index') {
      const weight = b.id.endsWith('_1') ? 0.35 : b.id.endsWith('_2') ? 0.45 : 0.35;
      ang += dir * indexCurl * weight;
    } else if (b.finger === 'middle') {
      const weight = b.id.endsWith('_1') ? 0.35 : b.id.endsWith('_2') ? 0.45 : 0.3;
      ang += dir * midCurl * weight;
    } else if (b.finger === 'ring') {
      const weight = b.id.endsWith('_1') ? 0.35 : 0.35;
      ang += dir * ringCurl * weight;
    }

    localAngles[i] = ang;
    jointAnglesDeg[b.id] = Number(((ang * 180) / Math.PI).toFixed(2));
  }

  // Forward kinematics in aspect-corrected 2D space, outputting normalized UV-space affine matrices
  // Matrix maps rest normalized (nx, ny) -> posed normalized (nx', ny')
  const worldA = new Float32Array(count); // cos
  const worldB = new Float32Array(count); // -sin
  const worldC = new Float32Array(count); // sin
  const worldD = new Float32Array(count); // cos
  const worldTx = new Float32Array(count);
  const worldTy = new Float32Array(count);

  const matRows0 = new Float32Array(count * 4);
  const matRows1 = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const b = bones[i];
    const ang = localAngles[i];
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    // Pivot in aspect-corrected space: (b.x * aspect, b.y)
    const px = b.x * aspect;
    const py = b.y;

    // Local rotation around (px, py): R(ang) * (v - p) + p
    const ltx = px - (ca * px - sa * py);
    const lty = py - (sa * px + ca * py);

    if (b.parent < 0) {
      worldA[i] = ca;
      worldB[i] = -sa;
      worldC[i] = sa;
      worldD[i] = ca;
      worldTx[i] = ltx;
      worldTy[i] = lty;
    } else {
      const p = b.parent;
      // Combine parent * local
      worldA[i] = worldA[p] * ca + worldB[p] * sa;
      worldB[i] = worldA[p] * -sa + worldB[p] * ca;
      worldC[i] = worldC[p] * ca + worldD[p] * sa;
      worldD[i] = worldC[p] * -sa + worldD[p] * ca;
      worldTx[i] = worldA[p] * ltx + worldB[p] * lty + worldTx[p];
      worldTy[i] = worldC[p] * ltx + worldD[p] * lty + worldTy[p];
    }

    // Store matrix operating directly on normalized (nx, ny) -> normalized (nx', ny')
    // nx' = (A * nx * aspect + B * ny + Tx) / aspect = A*nx + (B/aspect)*ny + Tx/aspect
    // ny' = C * nx * aspect + D * ny + Ty
    matRows0[i * 4 + 0] = worldA[i];
    matRows0[i * 4 + 1] = worldB[i] / aspect;
    matRows0[i * 4 + 2] = worldTx[i] / aspect;
    matRows0[i * 4 + 3] = 0;

    matRows1[i * 4 + 0] = worldC[i] * aspect;
    matRows1[i * 4 + 1] = worldD[i];
    matRows1[i * 4 + 2] = worldTy[i];
    matRows1[i * 4 + 3] = 0;
  }

  const transformPoint = (nx: number, ny: number, boneIdx: number) => {
    const i = Math.max(0, Math.min(count - 1, boneIdx));
    const x =
      matRows0[i * 4 + 0] * nx +
      matRows0[i * 4 + 1] * ny +
      matRows0[i * 4 + 2];
    const y =
      matRows1[i * 4 + 0] * nx +
      matRows1[i * 4 + 1] * ny +
      matRows1[i * 4 + 2];
    return { x, y };
  };

  return { matRows0, matRows1, jointAnglesDeg, transformPoint };
}

export function handNormalizedToScreen(
  nx: number,
  ny: number,
  placement: HandPlacement
): { x: number; y: number } {
  const cx = placement.xPx + placement.wPx * 0.5;
  const cy = placement.yPx + placement.hPx * 0.5;
  const lx = (nx - 0.5) * placement.wPx;
  const ly = (ny - 0.5) * placement.hPx;
  const c = Math.cos(placement.baseAngleRad);
  const s = Math.sin(placement.baseAngleRad);
  return {
    x: cx + lx * c - ly * s,
    y: cy + lx * s + ly * c,
  };
}

export function updateHandLiveState(
  out: HandLiveState,
  robotP: HandPlacement,
  humanP: HandPlacement,
  robotSolve: ReturnType<typeof solveBoneMatrices>,
  humanSolve: ReturnType<typeof solveBoneMatrices>,
  robotJointPulse: number
): void {
  const rTipN = robotSolve.transformPoint(0.989, 0.661, 5);
  const rKn1N = robotSolve.transformPoint(0.77, 0.58, 3);
  const rKn2N = robotSolve.transformPoint(0.76, 0.68, 6);
  const hTipN = humanSolve.transformPoint(0.011, 0.148, 5);
  const hKnN = humanSolve.transformPoint(0.27, 0.22, 3);

  const rTip = handNormalizedToScreen(rTipN.x, rTipN.y, robotP);
  const rKn1 = handNormalizedToScreen(rKn1N.x, rKn1N.y, robotP);
  const rKn2 = handNormalizedToScreen(rKn2N.x, rKn2N.y, robotP);
  const hTip = handNormalizedToScreen(hTipN.x, hTipN.y, humanP);
  const hKn = handNormalizedToScreen(hKnN.x, hKnN.y, humanP);

  out.robotTip = rTip;
  out.robotKnuckle1 = rKn1;
  out.robotKnuckle2 = rKn2;
  out.humanIndexTip = hTip;
  out.humanKnuckle = hKn;
  out.gapCenter = {
    x: (rTip.x + hTip.x) * 0.5,
    y: (rTip.y + hTip.y) * 0.5,
  };
  out.gapDistPx = Math.hypot(hTip.x - rTip.x, hTip.y - rTip.y);
  out.robotJointPulse = robotJointPulse;
  out.boneAngles = {
    humanIndex1: humanSolve.jointAnglesDeg['index_1'] ?? 0,
    humanIndex2: humanSolve.jointAnglesDeg['index_2'] ?? 0,
    humanIndex3: humanSolve.jointAnglesDeg['index_3'] ?? 0,
    humanMiddle1: humanSolve.jointAnglesDeg['middle_1'] ?? 0,
    robotIndex1: robotSolve.jointAnglesDeg['index_1'] ?? 0,
    robotIndex2: robotSolve.jointAnglesDeg['index_2'] ?? 0,
    robotIndex3: robotSolve.jointAnglesDeg['index_3'] ?? 0,
    robotWristY: Number(robotP.yPx.toFixed(1)),
    humanWristY: Number(humanP.yPx.toFixed(1)),
  };
}
