import React, { useEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../config/portfolioConfig';
import { ScenePointerState } from '../types/scene';
import {
  computeHandPlacements,
  HandMeshData,
  HandPlacement,
  solveBoneMatrices,
  TapBurstState,
  updateHandLiveState,
} from '../utils/handSkinning';

interface BackgroundSceneProps {
  pointerRef: React.MutableRefObject<ScenePointerState>;
}

const BACKDROP_VERT_SRC = `#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const BACKDROP_FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_tex;
uniform sampler2D u_swayMap;
uniform sampler2D u_cloudHigh;
uniform sampler2D u_cloudMid;
uniform sampler2D u_cloudHoriz;
uniform vec2 u_resolution;
uniform vec2 u_texSize;
uniform float u_coverAnchorY;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec2 u_pointerVel;
uniform float u_pointerActive;
uniform vec2 u_tapPos;
uniform float u_tapAge;
uniform float u_impulseAge;
uniform vec2 u_impulsePos;
uniform vec2 u_impulseDir;
uniform float u_impulseStrength;
uniform float u_holdGust;
uniform float u_octaves;
uniform vec2 u_skyShift;
uniform float u_cloudPush;
uniform float u_cloudsReady;

in vec2 v_uv;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p, float octaves) {
  float v = 0.0;
  v += 0.65 * noise(p);
  if (octaves > 1.5) {
    v += 0.35 * noise(p * 2.07 + vec2(13.1, 7.7));
  }
  return v - 0.5;
}

vec2 coverUv(vec2 screenUv, vec2 res, vec2 texSz, float anchorY) {
  float viewAspect = res.x / max(1.0, res.y);
  float texAspect = texSz.x / max(1.0, texSz.y);
  vec2 uv = screenUv;
  if (viewAspect > texAspect) {
    float scaleY = texAspect / viewAspect;
    uv.y = (screenUv.y - anchorY) * scaleY + anchorY;
  } else {
    float scaleX = viewAspect / texAspect;
    uv.x = (screenUv.x - 0.5) * scaleX + 0.5;
  }
  return clamp(uv, 0.001, 0.999);
}

vec4 sampleCloud(sampler2D tex, vec2 uv, float speed, float topY, float bandH, float parallaxScale) {
  if (uv.y < topY || uv.y > topY + bandH) return vec4(0.0);
  float localY = (uv.y - topY) / bandH;
  float x = fract(uv.x * 0.72 + u_time * speed - u_cloudPush * 0.00022 - u_pointer.x * parallaxScale);
  return texture(tex, vec2(x, localY));
}

void main() {
  vec2 uv = coverUv(v_uv, u_resolution, u_texSize, u_coverAnchorY);
  vec4 sway = texture(u_swayMap, uv);
  float swayWeight = sway.r;
  float flowerPhase = sway.g;
  float pivotNorm = sway.b;

  // Early-out sky pixels: skip grass & flower wind math, apply subtle sky parallax + clouds
  if (swayWeight < 0.006 && flowerPhase < 0.006) {
    vec2 skyUv = clamp(uv + u_skyShift * 0.65, 0.001, 0.999);
    skyUv.x = clamp(skyUv.x - u_pointer.x * 0.0035, 0.001, 0.999);
    vec3 skyCol = texture(u_tex, skyUv).rgb;

    if (u_cloudsReady > 0.5) {
      vec4 c1 = sampleCloud(u_cloudHigh, v_uv, 0.0055, 0.01, 0.27, 0.0035);
      vec4 c2 = sampleCloud(u_cloudMid, v_uv, -0.0085, 0.13, 0.31, 0.0055);
      vec4 c3 = sampleCloud(u_cloudHoriz, v_uv, 0.0135, 0.25, 0.34, 0.0075);
      skyCol = mix(skyCol, c1.rgb, c1.a * 0.68);
      skyCol = mix(skyCol, c2.rgb, c2.a * 0.72);
      skyCol = mix(skyCol, c3.rgb, c3.a * 0.78);
    }

    // Fine image grain + shared warm daylight grade
    float gr = (hash(gl_FragCoord.xy + fract(u_time) * 19.0) - 0.5) * 0.018;
    outColor = vec4(clamp(skyCol + gr, 0.0, 1.0), 1.0);
    return;
  }

  // Travelling wind gust wave every ~9.5s across the hill
  float gustPhase = fract(u_time / 9.5);
  float gustFront = gustPhase * 1.65 - 0.32;
  float gustBand = exp(-pow((uv.x - gustFront) * 4.4, 2.0));
  float gustWave = gustBand * sin(u_time * 3.1 - uv.x * 9.0) * 0.65 + gustBand * 0.55;

  // Multi-octave grass sway (6-14px amplitude at near grass, less far away)
  float n1 = fbm(vec2(uv.x * 6.5 - u_time * 0.42, uv.y * 4.2 + u_time * 0.12), u_octaves);
  float baseSwayPx = (n1 * 11.0 + gustWave * 10.5 + sin(u_time * 1.45 + uv.x * 5.2) * 3.2);
  vec2 disp = vec2(baseSwayPx / u_resolution.x, (n1 * 2.4) / u_resolution.y) * swayWeight;

  // Per-flower head sway & tilt around its stem pivot (40-120px below)
  if (flowerPhase > 0.01) {
    float ph = flowerPhase * 6.2831853;
    float pivotPx = max(36.0, pivotNorm * 140.0);
    float freq = 2.15 + flowerPhase * 0.65;
    float tiltAng = (0.048 * sin(u_time * freq + ph) + 0.025 * gustBand) * (0.55 + 0.45 * swayWeight);
    // Offset relative to stem pivot below
    vec2 relPivot = vec2(0.0, pivotPx / u_texSize.y);
    float ca = cos(tiltAng);
    float sa = sin(tiltAng);
    vec2 local = vec2(0.0, -relPivot.y);
    vec2 rotated = vec2(local.x * ca - local.y * sa, local.x * sa + local.y * ca);
    disp += (rotated - local) * 0.9 + vec2((3.5 * sin(u_time * freq + ph)) / u_resolution.x, 0.0);
  }

  // Pointer wake + click shockwave ring + hold-to-gust
  vec2 ptrUv = u_pointer * 0.5 + 0.5;
  float dPtr = length((v_uv - ptrUv) * vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0));
  float wake = exp(-dPtr * dPtr * 22.0) * u_pointerActive;
  disp += u_pointerVel * (0.008 * wake * swayWeight);

  if (u_impulseAge >= 0.0 && u_impulseAge < 1.35) {
    float env = exp(-u_impulseAge * 2.1) * u_impulseStrength;
    float radius = u_impulseAge * 0.62;
    float dImp = length((v_uv - u_impulsePos) * vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0));
    float ring = exp(-pow((dImp - radius) * 14.0, 2.0));
    vec2 away = normalize((v_uv - u_impulsePos) + vec2(0.0001));
    disp += (away * ring * 0.014 + u_impulseDir * 0.012 * exp(-dImp * 2.5)) * env * swayWeight;
  }

  if (u_holdGust > 0.01) {
    disp += u_impulseDir * (0.014 * u_holdGust * swayWeight);
  }

  vec2 sampleUv = clamp(uv - disp, 0.001, 0.999);
  vec3 col = texture(u_tex, sampleUv).rgb;

  // Slow drifting cloud shadows across the meadow hill
  float shadowBand = noise(vec2(uv.x * 2.4 - u_time * 0.045, uv.y * 1.6 + u_time * 0.015));
  float shadowFactor = mix(0.89, 1.03, smoothstep(0.32, 0.72, shadowBand));
  col *= mix(1.0, shadowFactor, smoothstep(0.05, 0.55, swayWeight));

  // Shared grade + grain
  col = clamp(col * vec3(1.01, 1.015, 0.995), 0.0, 1.0);
  float gr = (hash(gl_FragCoord.xy + fract(u_time) * 19.0) - 0.5) * 0.018;
  outColor = vec4(clamp(col + gr, 0.0, 1.0), 1.0);
}
`;

const HAND_VERT_SRC = `#version 300 es
precision highp float;

in vec2 a_pos;
in vec2 a_boneIdx;
in vec2 a_boneWeight;

uniform vec4 u_bones0[15];
uniform vec4 u_bones1[15];
uniform vec4 u_placement; // xPx, yPx, wPx, hPx
uniform float u_baseAngle;
uniform vec2 u_viewportPx;

out vec2 v_uv;

vec2 applyBone(int idx, vec2 p) {
  vec4 r0 = u_bones0[idx];
  vec4 r1 = u_bones1[idx];
  return vec2(r0.x * p.x + r0.y * p.y + r0.z, r1.x * p.x + r1.y * p.y + r1.z);
}

void main() {
  int i0 = int(a_boneIdx.x + 0.5);
  int i1 = int(a_boneIdx.y + 0.5);
  vec2 posed = applyBone(i0, a_pos) * a_boneWeight.x + applyBone(i1, a_pos) * a_boneWeight.y;

  v_uv = a_pos;

  // Convert normalized hand coords -> CSS px with baseAngle around hand center
  vec2 center = u_placement.xy + u_placement.zw * 0.5;
  vec2 localPx = (posed - 0.5) * u_placement.zw;
  float ca = cos(u_baseAngle);
  float sa = sin(u_baseAngle);
  vec2 worldPx = center + vec2(localPx.x * ca - localPx.y * sa, localPx.x * sa + localPx.y * ca);

  vec2 ndc = vec2(
    (worldPx.x / max(1.0, u_viewportPx.x)) * 2.0 - 1.0,
    1.0 - (worldPx.y / max(1.0, u_viewportPx.y)) * 2.0
  );
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const HAND_FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_handTex;
uniform float u_time;
uniform float u_jointPulse;
uniform float u_isRobot;

in vec2 v_uv;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec4 tex = texture(u_handTex, v_uv);
  if (tex.a < 0.01) discard;

  // Shared sunlit grade + subtle grain matching backdrop
  vec3 col = tex.rgb;
  col = mix(col, col * vec3(1.02, 1.01, 0.985), 0.7);
  col = clamp((col - 0.5) * 1.03 + 0.51, 0.0, 1.0);

  if (u_isRobot > 0.5 && u_jointPulse > 0.01) {
    float dJoint = length((v_uv - vec2(0.77, 0.58)) * vec2(2.2, 1.0));
    float glow = exp(-dJoint * dJoint * 26.0) * u_jointPulse * 0.35;
    col += vec3(0.45, 0.78, 1.0) * glow;
  }

  float gr = (hash(gl_FragCoord.xy + fract(u_time) * 19.0) - 0.5) * 0.016;
  col = clamp(col + gr, 0.0, 1.0);
  outColor = vec4(col, tex.a);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('Shader compile error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Program link error:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function loadTex(
  gl: WebGL2RenderingContext,
  url: string,
  wrapX: number,
  nearest = false
): Promise<{ tex: WebGLTexture; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const tex = gl.createTexture();
      if (!tex) {
        reject(new Error('No GL texture'));
        return;
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapX);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const filt = nearest ? gl.NEAREST : gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      resolve({ tex, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });
}

function pickBestWidth(px: number): number {
  if (px <= 768) return 768;
  if (px <= 1280) return 1280;
  if (px <= 1920) return 1920;
  if (px <= 2560) return 2560;
  return 3840;
}

export const BackgroundScene: React.FC<BackgroundSceneProps> = ({ pointerRef }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglActive, setWebglActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let cancelled = false;
    let idleHandle: number | null = null;
    let fallbackTimer: number | null = null;
    let cleanupFn: (() => void) | null = null;

    const initWebGL = () => {
      if (cancelled || motionQuery.matches) return;

      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: true,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
      if (!gl) return;

      const bgProg = linkProgram(gl, BACKDROP_VERT_SRC, BACKDROP_FRAG_SRC);
      const handProg = linkProgram(gl, HAND_VERT_SRC, HAND_FRAG_SRC);
      if (!bgProg || !handProg) return;

      // Fullscreen quad VAO
      const bgVao = gl.createVertexArray();
      const bgBuf = gl.createBuffer();
      gl.bindVertexArray(bgVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bgBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const aPosBg = gl.getAttribLocation(bgProg, 'a_pos');
      gl.enableVertexAttribArray(aPosBg);
      gl.vertexAttribPointer(aPosBg, 2, gl.FLOAT, false, 0, 0);

      // Uniforms for backdrop
      const uTex = gl.getUniformLocation(bgProg, 'u_tex');
      const uSwayMap = gl.getUniformLocation(bgProg, 'u_swayMap');
      const uCloudHigh = gl.getUniformLocation(bgProg, 'u_cloudHigh');
      const uCloudMid = gl.getUniformLocation(bgProg, 'u_cloudMid');
      const uCloudHoriz = gl.getUniformLocation(bgProg, 'u_cloudHoriz');
      const uRes = gl.getUniformLocation(bgProg, 'u_resolution');
      const uTexSize = gl.getUniformLocation(bgProg, 'u_texSize');
      const uCoverAnchorY = gl.getUniformLocation(bgProg, 'u_coverAnchorY');
      const uTime = gl.getUniformLocation(bgProg, 'u_time');
      const uPtr = gl.getUniformLocation(bgProg, 'u_pointer');
      const uPtrVel = gl.getUniformLocation(bgProg, 'u_pointerVel');
      const uPtrActive = gl.getUniformLocation(bgProg, 'u_pointerActive');
      const uTapPos = gl.getUniformLocation(bgProg, 'u_tapPos');
      const uTapAge = gl.getUniformLocation(bgProg, 'u_tapAge');
      const uImpulseAge = gl.getUniformLocation(bgProg, 'u_impulseAge');
      const uImpulsePos = gl.getUniformLocation(bgProg, 'u_impulsePos');
      const uImpulseDir = gl.getUniformLocation(bgProg, 'u_impulseDir');
      const uImpulseStrength = gl.getUniformLocation(bgProg, 'u_impulseStrength');
      const uHoldGust = gl.getUniformLocation(bgProg, 'u_holdGust');
      const uOctaves = gl.getUniformLocation(bgProg, 'u_octaves');
      const uSkyShift = gl.getUniformLocation(bgProg, 'u_skyShift');
      const uCloudPush = gl.getUniformLocation(bgProg, 'u_cloudPush');
      const uCloudsReady = gl.getUniformLocation(bgProg, 'u_cloudsReady');

      // Uniforms for hands
      const uBones0 = gl.getUniformLocation(handProg, 'u_bones0[0]');
      const uBones1 = gl.getUniformLocation(handProg, 'u_bones1[0]');
      const uPlacement = gl.getUniformLocation(handProg, 'u_placement');
      const uBaseAngle = gl.getUniformLocation(handProg, 'u_baseAngle');
      const uViewportPx = gl.getUniformLocation(handProg, 'u_viewportPx');
      const uHandTex = gl.getUniformLocation(handProg, 'u_handTex');
      const uHandTime = gl.getUniformLocation(handProg, 'u_time');
      const uJointPulse = gl.getUniformLocation(handProg, 'u_jointPulse');
      const uIsRobot = gl.getUniformLocation(handProg, 'u_isRobot');

      const computeIsMobile = () =>
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 700;
      let isMobileGPU = computeIsMobile();

      let texReady = false;
      let swayReady = false;
      let cloudsReady = false;
      let bgTex: WebGLTexture | null = null;
      let swayTex: WebGLTexture | null = null;
      let cloudHighTex: WebGLTexture | null = null;
      let cloudMidTex: WebGLTexture | null = null;
      let cloudHorizTex: WebGLTexture | null = null;
      let texW = 1920;
      let texH = 1080;
      let loadedKey = '';

      interface HandGLResources {
        vao: WebGLVertexArrayObject;
        posBuf: WebGLBuffer;
        idxBuf: WebGLBuffer;
        boneIdxBuf: WebGLBuffer;
        boneWBuf: WebGLBuffer;
        ebo: WebGLBuffer;
        triCount: number;
        tex: WebGLTexture;
        aspect: number;
      }
      let robotGL: HandGLResources | null = null;
      let humanGL: HandGLResources | null = null;

      let rafId: number | null = null;
      let inView = true;
      let lastFrameMs = 0;
      let throttle30 = isMobileGPU;
      let slowFrames = 0;
      let ptrBlend = 0;
      let holdGust = 0;
      let leanX = 0;
      let leanY = 0;
      const startTime = performance.now();

      const burstState: TapBurstState = {
        burstActive: false,
        burstStartAt: 0,
        burstCount: 3,
        tapDurationMs: 620,
        tapGapMs: 140,
        nextBurstAt: startTime + 1800,
        curlPeakDeg: 11,
      };

      const buildHandResources = (
        mesh: HandMeshData,
        tex: WebGLTexture,
        imgW: number,
        imgH: number
      ): HandGLResources | null => {
        const vao = gl.createVertexArray();
        const posBuf = gl.createBuffer();
        const idxBuf = gl.createBuffer();
        const boneIdxBuf = gl.createBuffer();
        const boneWBuf = gl.createBuffer();
        const ebo = gl.createBuffer();
        if (!vao || !posBuf || !idxBuf || !boneIdxBuf || !boneWBuf || !ebo) return null;

        gl.bindVertexArray(vao);

        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.positions), gl.STATIC_DRAW);
        const locPos = gl.getAttribLocation(handProg, 'a_pos');
        gl.enableVertexAttribArray(locPos);
        gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, boneIdxBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.boneIndices), gl.STATIC_DRAW);
        const locBIdx = gl.getAttribLocation(handProg, 'a_boneIdx');
        gl.enableVertexAttribArray(locBIdx);
        gl.vertexAttribPointer(locBIdx, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, boneWBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.boneWeights), gl.STATIC_DRAW);
        const locBW = gl.getAttribLocation(handProg, 'a_boneWeight');
        gl.enableVertexAttribArray(locBW);
        gl.vertexAttribPointer(locBW, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.indices), gl.STATIC_DRAW);

        return {
          vao,
          posBuf,
          idxBuf,
          boneIdxBuf,
          boneWBuf,
          ebo,
          triCount: mesh.triangleCount,
          tex,
          aspect: imgW / Math.max(1, imgH),
        };
      };

      const loadSecondaryAssets = async () => {
        try {
          const [swayRes, c1, c2, c3, hTex, rTex, hMeshJson, rMeshJson] = await Promise.all([
            loadTex(gl, '/assets/meadow-sway-map.png', gl.CLAMP_TO_EDGE, true),
            loadTex(gl, '/assets/cloud-band-high.webp', gl.REPEAT),
            loadTex(gl, '/assets/cloud-band-mid.webp', gl.REPEAT),
            loadTex(gl, '/assets/cloud-band-horizon.webp', gl.REPEAT),
            loadTex(gl, '/assets/hand-human.webp', gl.CLAMP_TO_EDGE),
            loadTex(gl, '/assets/hand-robot.webp', gl.CLAMP_TO_EDGE),
            fetch('/assets/hand-human-mesh.json').then((r) => r.json()),
            fetch('/assets/hand-robot-mesh.json').then((r) => r.json()),
          ]);
          if (cancelled) return;
          swayTex = swayRes.tex;
          swayReady = true;
          cloudHighTex = c1.tex;
          cloudMidTex = c2.tex;
          cloudHorizTex = c3.tex;
          cloudsReady = true;

          const tier = isMobileGPU ? 'mobile' : 'desktop';
          humanGL = buildHandResources(hMeshJson[tier], hTex.tex, hTex.width, hTex.height);
          robotGL = buildHandResources(rMeshJson[tier], rTex.tex, rTex.width, rTex.height);
          pointerRef.current.webglActive = true;
        } catch (err) {
          console.warn('Secondary WebGL asset load warning:', err);
        }
      };

      const loadBackdropTexture = () => {
        const dprCap = isMobileGPU ? 1.5 : 2;
        const containerAspect = container.clientWidth / Math.max(1, container.clientHeight);
        let targetKey = '';
        let targetSrc = '';
        if (containerAspect <= 1) {
          const pixelW = container.clientWidth * dprCap;
          const portraitW = pixelW <= 780 ? 780 : pixelW <= 1170 ? 1170 : 1560;
          targetKey = 'portrait-' + portraitW;
          targetSrc = `/assets/meadow-clean-v8-portrait-${portraitW}.webp`;
        } else {
          const targetW = pickBestWidth(container.clientWidth * dprCap);
          targetKey = 'landscape-' + targetW;
          targetSrc = `/assets/meadow-clean-v8-${targetW}.webp`;
        }
        if (targetKey === loadedKey) return;
        loadedKey = targetKey;

        loadTex(gl, targetSrc, gl.CLAMP_TO_EDGE)
          .then(({ tex, width, height }) => {
            if (cancelled || loadedKey !== targetKey) {
              gl.deleteTexture(tex);
              return;
            }
            if (bgTex) gl.deleteTexture(bgTex);
            bgTex = tex;
            texW = width;
            texH = height;
            texReady = true;
            setWebglActive(true);
            startLoop();
          })
          .catch(() => {});
      };

      const syncCanvasSize = () => {
        isMobileGPU = computeIsMobile();
        if (isMobileGPU) throttle30 = true;
        const dprCap = isMobileGPU ? 1.5 : 2;
        const renderScale = isMobileGPU ? 0.6 : 1;
        const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
        const w = Math.max(1, Math.round(container.clientWidth * dpr * renderScale));
        const h = Math.max(1, Math.round(container.clientHeight * dpr * renderScale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        loadBackdropTexture();
      };

      const renderHand = (
        res: HandGLResources,
        placement: HandPlacement,
        mat0: Float32Array,
        mat1: Float32Array,
        vw: number,
        vh: number,
        tSec: number,
        jointPulse: number,
        isRobot: boolean
      ) => {
        gl.useProgram(handProg);
        gl.bindVertexArray(res.vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, res.tex);
        gl.uniform1i(uHandTex, 0);
        gl.uniform4fv(uBones0, mat0);
        gl.uniform4fv(uBones1, mat1);
        gl.uniform4f(uPlacement, placement.xPx, placement.yPx, placement.wPx, placement.hPx);
        gl.uniform1f(uBaseAngle, placement.baseAngleRad);
        gl.uniform2f(uViewportPx, vw, vh);
        gl.uniform1f(uHandTime, tSec);
        gl.uniform1f(uJointPulse, jointPulse);
        gl.uniform1f(uIsRobot, isRobot ? 1.0 : 0.0);
        gl.drawElements(gl.TRIANGLES, res.triCount * 3, gl.UNSIGNED_SHORT, 0);
      };

      const renderFrame = (now: number) => {
        if (cancelled || !inView || document.hidden || motionQuery.matches) {
          rafId = null;
          return;
        }

        if (lastFrameMs > 0) {
          const dt = now - lastFrameMs;
          if (throttle30 && dt < 31) {
            rafId = window.requestAnimationFrame(renderFrame);
            return;
          }
          if (dt > 24) {
            slowFrames += 1;
            if (slowFrames >= 8) throttle30 = true;
          } else {
            slowFrames = 0;
          }
        }
        lastFrameMs = now;

        const tSec = (now - startTime) * 0.001;
        const vw = Math.max(1, container.clientWidth);
        const vh = Math.max(1, container.clientHeight);

        if (texReady && bgTex) {
          gl.disable(gl.BLEND);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.useProgram(bgProg);
          gl.bindVertexArray(bgVao);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, bgTex);
          gl.uniform1i(uTex, 0);

          if (swayReady && swayTex) {
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, swayTex);
            gl.uniform1i(uSwayMap, 1);
          }

          if (cloudsReady && cloudHighTex && cloudMidTex && cloudHorizTex) {
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, cloudHighTex);
            gl.uniform1i(uCloudHigh, 2);
            gl.activeTexture(gl.TEXTURE3);
            gl.bindTexture(gl.TEXTURE_2D, cloudMidTex);
            gl.uniform1i(uCloudMid, 3);
            gl.activeTexture(gl.TEXTURE4);
            gl.bindTexture(gl.TEXTURE_2D, cloudHorizTex);
            gl.uniform1i(uCloudHoriz, 4);
          }

          gl.uniform2f(uRes, canvas.width, canvas.height);
          gl.uniform2f(uTexSize, texW, texH);
          gl.uniform1f(uCoverAnchorY, vw <= 640 ? 0.58 : 0.62);
          gl.uniform1f(uTime, tSec);

          const ptr = pointerRef.current;
          ptrBlend += ((ptr.active ? 1 : 0) - ptrBlend) * 0.08;
          gl.uniform2f(uPtr, ptr.x, ptr.y);
          gl.uniform2f(uPtrVel, ptr.vx * 0.1, ptr.vy * 0.1);
          gl.uniform1f(uPtrActive, ptrBlend);

          const tapAge = ptr.tapPulseAt > 0 ? (now - ptr.tapPulseAt) * 0.001 : -1;
          gl.uniform2f(uTapPos, ptr.tapX, ptr.tapY);
          gl.uniform1f(uTapAge, tapAge);

          const impulseAge = ptr.impulseAt > 0 ? (now - ptr.impulseAt) * 0.001 : -1;
          gl.uniform1f(uImpulseAge, impulseAge);
          gl.uniform2f(uImpulsePos, ptr.impulseX, ptr.impulseY);
          gl.uniform2f(uImpulseDir, ptr.impulseDirX, ptr.impulseDirY);
          gl.uniform1f(uImpulseStrength, ptr.impulseStrength);

          const holdTarget = ptr.holding ? Math.min(1, (now - ptr.holdStartedAt) / 1200) : 0;
          holdGust += (holdTarget - holdGust) * 0.07;
          gl.uniform1f(uHoldGust, holdGust);
          gl.uniform1f(uOctaves, isMobileGPU ? 1 : 2);
          gl.uniform2f(uSkyShift, ptr.skyShift / Math.max(1, canvas.width), 0);
          gl.uniform1f(uCloudPush, ptr.cloudPush);
          gl.uniform1f(uCloudsReady, cloudsReady ? 1 : 0);

          gl.drawArrays(gl.TRIANGLES, 0, 6);

          // Render 2D skinned-mesh hands in the same WebGL2 pass
          if (portfolioConfig.hands.handsEnabled && robotGL && humanGL) {
            // Update tap burst schedule
            if (!burstState.burstActive && now >= burstState.nextBurstAt) {
              burstState.burstActive = true;
              burstState.burstStartAt = now;
              burstState.burstCount = 2 + Math.floor(Math.random() * 3); // 2-4 taps
              burstState.tapDurationMs = 520 + Math.random() * 240; // 0.52-0.76s
              burstState.curlPeakDeg = 9 + Math.random() * 5; // 9-14 deg
              ptr.hands.lastTapAt = now;
            } else if (burstState.burstActive) {
              const totalDur =
                burstState.burstCount * (burstState.tapDurationMs + burstState.tapGapMs) + 350;
              if (now - burstState.burstStartAt >= totalDur) {
                burstState.burstActive = false;
                burstState.nextBurstAt = now + 3000 + Math.random() * 4000; // 3-7s pause
              }
            }

            leanX += (ptr.x - leanX) * 0.045;
            leanY += (ptr.y - leanY) * 0.045;
            const approachT =
              0.5 - 0.5 * Math.cos((tSec * 2 * Math.PI) / (portfolioConfig.hands.approachPeriodMs * 0.001));

            const placements = computeHandPlacements(
              vw,
              vh,
              humanGL.aspect,
              robotGL.aspect,
              leanX,
              leanY,
              approachT,
              tSec,
              portfolioConfig.hands.minGapPx
            );

            const robotSolve = solveBoneMatrices('robot', now, burstState, robotGL.aspect);
            const humanSolve = solveBoneMatrices('human', now, burstState, humanGL.aspect);

            const rPulse = Math.min(1, Math.abs(robotSolve.jointAnglesDeg['index_2'] ?? 0) / 5.5);
            updateHandLiveState(
              ptr.hands,
              placements.robot,
              placements.human,
              robotSolve,
              humanSolve,
              rPulse
            );

            (window as unknown as Record<string, unknown>).__sceneTelemetry = {
              webglActive: true,
              boneAngles: ptr.hands.boneAngles,
              robotTip: ptr.hands.robotTip,
              humanIndexTip: ptr.hands.humanIndexTip,
              gapDistPx: ptr.hands.gapDistPx,
              frameMs: now,
            };

            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

            renderHand(
              robotGL,
              placements.robot,
              robotSolve.matRows0,
              robotSolve.matRows1,
              vw,
              vh,
              tSec,
              rPulse,
              true
            );
            renderHand(
              humanGL,
              placements.human,
              humanSolve.matRows0,
              humanSolve.matRows1,
              vw,
              vh,
              tSec,
              0,
              false
            );
          }
        }

        rafId = window.requestAnimationFrame(renderFrame);
      };

      const startLoop = () => {
        if (rafId === null && inView && !document.hidden && !motionQuery.matches && texReady) {
          lastFrameMs = 0;
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      const stopLoop = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      syncCanvasSize();
      loadSecondaryAssets();

      const ro = new ResizeObserver(syncCanvasSize);
      ro.observe(container);

      const io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (inView) startLoop();
          else stopLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(container);

      const handleVisibilityOrMotion = () => {
        if (document.hidden || motionQuery.matches) {
          stopLoop();
          if (motionQuery.matches) {
            pointerRef.current.webglActive = false;
            setWebglActive(false);
          }
        } else {
          if (texReady) {
            pointerRef.current.webglActive = Boolean(robotGL && humanGL);
            setWebglActive(true);
          }
          startLoop();
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityOrMotion);
      motionQuery.addEventListener('change', handleVisibilityOrMotion);

      cleanupFn = () => {
        stopLoop();
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', handleVisibilityOrMotion);
        motionQuery.removeEventListener('change', handleVisibilityOrMotion);
        if (bgTex) gl.deleteTexture(bgTex);
        if (swayTex) gl.deleteTexture(swayTex);
        if (cloudHighTex) gl.deleteTexture(cloudHighTex);
        if (cloudMidTex) gl.deleteTexture(cloudMidTex);
        if (cloudHorizTex) gl.deleteTexture(cloudHorizTex);
        if (bgBuf) gl.deleteBuffer(bgBuf);
        if (bgVao) gl.deleteVertexArray(bgVao);
        [robotGL, humanGL].forEach((res) => {
          if (!res) return;
          gl.deleteTexture(res.tex);
          gl.deleteBuffer(res.posBuf);
          gl.deleteBuffer(res.idxBuf);
          gl.deleteBuffer(res.boneIdxBuf);
          gl.deleteBuffer(res.boneWBuf);
          gl.deleteBuffer(res.ebo);
          gl.deleteVertexArray(res.vao);
        });
        gl.deleteProgram(bgProg);
        gl.deleteProgram(handProg);
      };
    };

    // Defer WebGL init until after first paint (LCP)
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    const startAfterFirstPaint = () => {
      if (window.matchMedia('(max-width: 1024px)').matches) {
        fallbackTimer = window.setTimeout(initWebGL, 6000);
      } else {
        initWebGL();
      }
    };
    if (typeof ric === 'function') {
      idleHandle = ric(startAfterFirstPaint, { timeout: 500 });
    } else {
      fallbackTimer = window.setTimeout(startAfterFirstPaint, 80);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null) {
        const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
        cic?.(idleHandle);
      }
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      cleanupFn?.();
    };
  }, [pointerRef]);

  return (
    <div ref={containerRef} className="scene-layer" aria-hidden="true">
      <div className="backdrop-wrap">
        <picture>
          <source
            type="image/avif"
            media="(max-aspect-ratio: 1/1)"
            srcSet="/assets/meadow-clean-v8-portrait-780.avif 780w, /assets/meadow-clean-v8-portrait-1170.avif 1170w, /assets/meadow-clean-v8-portrait-1560.avif 1560w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            media="(max-aspect-ratio: 1/1)"
            srcSet="/assets/meadow-clean-v8-portrait-780.webp 780w, /assets/meadow-clean-v8-portrait-1170.webp 1170w, /assets/meadow-clean-v8-portrait-1560.webp 1560w"
            sizes="100vw"
          />
          <source
            type="image/avif"
            media="(min-aspect-ratio: 1001/1000)"
            srcSet="/assets/meadow-clean-v8-768.avif 768w, /assets/meadow-clean-v8-1280.avif 1280w, /assets/meadow-clean-v8-1920.avif 1920w, /assets/meadow-clean-v8-2560.avif 2560w, /assets/meadow-clean-v8-3840.avif 3840w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            media="(min-aspect-ratio: 1001/1000)"
            srcSet="/assets/meadow-clean-v8-768.webp 768w, /assets/meadow-clean-v8-1280.webp 1280w, /assets/meadow-clean-v8-1920.webp 1920w, /assets/meadow-clean-v8-2560.webp 2560w, /assets/meadow-clean-v8-3840.webp 3840w"
            sizes="100vw"
          />
          <img
            className="backdrop-image"
            src="/assets/meadow-clean-v8-1920.webp"
            alt=""
            width={1920}
            height={1080}
            decoding="sync"
            fetchPriority="high"
            draggable={false}
          />
        </picture>

        <canvas
          ref={canvasRef}
          className="backdrop-webgl"
          style={{ opacity: webglActive ? 1 : 0 }}
        />
      </div>

      <div className="sky-readability-veil" />
      <div className="atmosphere-vignette" />
      <div className="atmosphere-grain" />
    </div>
  );
};




