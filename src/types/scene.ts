export interface LivePoint {
  x: number;
  y: number;
}

export interface HandLiveState {
  robotTip: LivePoint;
  robotKnuckle1: LivePoint;
  robotKnuckle2: LivePoint;
  humanIndexTip: LivePoint;
  humanKnuckle: LivePoint;
  gapCenter: LivePoint;
  gapDistPx: number;
  lastTapAt: number;
  robotJointPulse: number;
  boneAngles: {
    humanIndex1: number;
    humanIndex2: number;
    humanIndex3: number;
    humanMiddle1: number;
    robotIndex1: number;
    robotIndex2: number;
    robotIndex3: number;
    robotWristY: number;
    humanWristY: number;
  };
}

export interface ScenePointerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
  tapPulseAt: number;
  tapX: number;
  tapY: number;
  impulseAt: number;
  impulseX: number;
  impulseY: number;
  impulseDirX: number;
  impulseDirY: number;
  impulseStrength: number;
  holding: boolean;
  holdStartedAt: number;
  skyShift: number;
  cloudPush: number;
  scrollVelocity: number;
  webglActive: boolean;
  hands: HandLiveState;
}
