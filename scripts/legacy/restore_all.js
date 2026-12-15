const fs = require('fs');

// BackgroundScene.tsx
const bg = import React, { useEffect, useRef, useState } from 'react';

interface BackgroundSceneProps {
  pointerRef: React.MutableRefObject<{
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
  }>;
}

const VERT_SRC = \#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}\;

const FRAG_SRC = \#version 300 es
precision highp float;

uniform sampler2D u_tex;
uniform vec2 u_resolution;
uniform vec2 u_texSize;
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

float fbm2(vec2 p) {
  float v = 0.0;
  v += 0.65 * noise(p);
  v += 0.35 * noise(p * 2.07 + vec2(13.1, 7.7));
  return v - 0.5;
}

float fbm1(vec2 p) {
  return noise(p) - 0.5;
}

void main() {
  float canvasAspect = u_resolution.x / max(u_resolution.y, 1.0);
  float texAspect = u_texSize.x / max(u_texSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (canvasAspect > texAspect) {
    scale.y = texAspect / canvasAspect;
  } else {
    scale.x = canvasAspect / texAspect;
  }
  vec2 uv = (v_uv - vec2(0.5, 0.60)) * scale + vec2(0.5, 0.60);

  float hillCrest = 0.43 + 0.07 * pow(abs(v_uv.x - 0.52) * 2.0, 1.6);
  float grassMask = smoothstep(hillCrest - 0.03, hillCrest + 0.14, v_uv.y);
  float depthWeight = grassMask * mix(0.38, 1.0, smoothstep(hillCrest, 1.0, v_uv.y));

  vec2 windDir = normalize(vec2(1.0, -0.18));
  vec2 disp = vec2(0.0);
  float gust = 0.0;
  float flutter = 0.0;
  if (grassMask > 0.01) {
    vec2 windUv = v_uv * vec2(7.5, 5.2) - windDir * (u_time * 0.62);
    if (u_octaves < 1.5) {
      gust = fbm1(windUv * 0.55);
      flutter = fbm1(v_uv * vec2(16.0, 11.0) - windDir * (u_time * 1.45));
    } else {
      gust = fbm2(windUv * 0.55);
      flutter = fbm2(v_uv * vec2(16.0, 11.0) - windDir * (u_time * 1.45));
    }
    disp = vec2(
      (gust * 0.0055 + flutter * 0.0022),
      (gust * 0.0014 - flutter * 0.0009)
    ) * depthWeight;
    disp += windDir * u_holdGust * (0.005 + 0.004 * flutter) * depthWeight;
  }

  if (u_pointerActive > 0.01) {
    vec2 ptrUv = u_pointer * 0.5 + 0.5;
    vec2 diff = v_uv - ptrUv;
    diff.x *= canvasAspect;
    float d = length(diff);
    float pushFalloff = exp(-d * d * 28.0) * grassMask;
    vec2 pushDir = normalize(diff + vec2(0.0001));
    disp += (pushDir * 0.0045 + u_pointerVel * 0.0025) * pushFalloff * u_pointerActive;
  }

  if (u_impulseAge >= 0.0 && u_impulseAge < 1.4) {
    vec2 impDiff = v_uv - u_impulsePos;
    impDiff.x *= canvasAspect;
    float impD = length(impDiff);
    float impRingArg = (impD - u_impulseAge * 0.42) * 15.0;
    float ringGauss = exp(-impRingArg * impRingArg) * exp(-u_impulseAge * 2.3) * u_impulseStrength;
    disp += (normalize(impDiff + vec2(0.0001)) + u_impulseDir * 0.7) * ringGauss * 0.011 * (0.3 + 0.7 * grassMask);
  }

  vec2 sampleUvRaw = uv + disp;
  float skyWeight = 1.0 - grassMask;
  sampleUvRaw.x += (u_skyShift.x + sin(u_time * 0.07) * 0.0015) * skyWeight;
  float mx = 1.0 - abs(1.0 - 2.0 * fract(sampleUvRaw.x * 0.5));
  vec2 sampleUv = vec2(mx, clamp(sampleUvRaw.y, 0.001, 0.999));
  outColor = texture(u_tex, sampleUv);
}\;

function pickBestWidth(pixelWidth: number): number {
  if (pixelWidth <= 768) return 768;
  if (pixelWidth <= 1280) return 1280;
  if (pixelWidth <= 1920) return 1920;
  if (pixelWidth <= 2560) return 2560;
  return 3840;
}

function isLowPowerDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  return false;
}

export const BackgroundScene: React.FC<BackgroundSceneProps> = ({ pointerRef }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglActive, setWebglActive] = useState(false);
  const initialCheckDone = useRef(false);

  useEffect(() => {
    if (initialCheckDone.current) return;
    initialCheckDone.current = true;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || isLowPowerDevice()) {
      setWebglActive(false);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      setWebglActive(false);
      return;
    }

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return;
    }

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(prog, 'u_tex');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTexSize = gl.getUniformLocation(prog, 'u_texSize');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uPtr = gl.getUniformLocation(prog, 'u_pointer');
    const uPtrVel = gl.getUniformLocation(prog, 'u_pointerVel');
    const uPtrActive = gl.getUniformLocation(prog, 'u_pointerActive');
    const uTapPos = gl.getUniformLocation(prog, 'u_tapPos');
    const uTapAge = gl.getUniformLocation(prog, 'u_tapAge');
    const uImpulseAge = gl.getUniformLocation(prog, 'u_impulseAge');
    const uImpulsePos = gl.getUniformLocation(prog, 'u_impulsePos');
    const uImpulseDir = gl.getUniformLocation(prog, 'u_impulseDir');
    const uImpulseStrength = gl.getUniformLocation(prog, 'u_impulseStrength');
    const uHoldGust = gl.getUniformLocation(prog, 'u_holdGust');
    const uOctaves = gl.getUniformLocation(prog, 'u_octaves');
    const uSkyShift = gl.getUniformLocation(prog, 'u_skyShift');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let cancelled = false;
    let texReady = false;
    let texW = 1920;
    let texH = 1080;
    let loadedKey = '';

    const computeIsMobileGPU = () =>
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 700;
    let isMobileGPU = computeIsMobileGPU();
    let rafId: number | null = null;
    let inView = true;
    let lastFrameMs = 0;
    let throttle30 = isMobileGPU;
    let slowFrames = 0;
    let ptrBlend = 0;
    let holdGust = 0;
    const startTime = performance.now();

    const loadTextureForViewport = () => {
      const dprCap = isMobileGPU ? 1.5 : 2;
      const containerAspect = container.clientWidth / Math.max(1, container.clientHeight);
      let targetKey = '';
      if (containerAspect <= 1) {
        const pixelW = container.clientWidth * dprCap;
        const portraitW = pixelW <= 780 ? 780 : pixelW <= 1170 ? 1170 : 1560;
        targetKey = 'portrait-' + portraitW;
      } else {
        const targetW = pickBestWidth(container.clientWidth * dprCap);
        targetKey = 'landscape-' + targetW;
      }
      if (targetKey === loadedKey) return;
      loadedKey = targetKey;

      const targetSrc = containerAspect <= 1
        ? '/assets/meadow-portrait-' + targetKey.split('-')[1] + '.webp'
        : '/assets/meadow-' + targetKey.split('-')[1] + '.webp';

      const img = new Image();
      img.decoding = 'async';
      img.src = targetSrc;
      img.onload = () => {
        if (cancelled || loadedKey !== targetKey) return;
        texW = img.naturalWidth;
        texH = img.naturalHeight;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        texReady = true;
        setWebglActive(true);
        startLoop();
      };
    };

    const syncCanvasSize = () => {
      isMobileGPU = computeIsMobileGPU();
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
      loadTextureForViewport();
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
        if (dt > 20) {
          slowFrames += 1;
          if (slowFrames >= 6) throttle30 = true;
        } else {
          slowFrames = 0;
        }
      }
      lastFrameMs = now;

      if (texReady) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(uTex, 0);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uTexSize, texW, texH);
        gl.uniform1f(uTime, (now - startTime) * 0.001);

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
        gl.uniform2f(uImpulsePos, ptr.impulseX ?? 0.5, ptr.impulseY ?? 0.75);
        gl.uniform2f(uImpulseDir, ptr.impulseDirX ?? 1, ptr.impulseDirY ?? 0);
        gl.uniform1f(uImpulseStrength, ptr.impulseStrength ?? 1);
        const holdTarget = ptr.holding
          ? Math.min(1, (now - (ptr.holdStartedAt ?? now)) / 1200)
          : 0;
        holdGust += (holdTarget - holdGust) * 0.07;
        gl.uniform1f(uHoldGust, holdGust);
        gl.uniform1f(uOctaves, isMobileGPU ? 1 : 2);
        const skyShiftUv = (ptr.skyShift ?? 0) / Math.max(1, canvas.width);
        gl.uniform2f(uSkyShift, skyShiftUv, 0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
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
        if (motionQuery.matches) setWebglActive(false);
      } else {
        if (texReady) setWebglActive(true);
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrMotion);
    motionQuery.addEventListener('change', handleVisibilityOrMotion);

    return () => {
      cancelled = true;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityOrMotion);
      motionQuery.removeEventListener('change', handleVisibilityOrMotion);
      gl.deleteTexture(texture);
      gl.deleteBuffer(quadBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [pointerRef]);

  return (
    <div ref={containerRef} className="scene-layer" aria-hidden="true">
      <div className="backdrop-wrap">
        <picture>
          <source
            type="image/avif"
            media="(max-aspect-ratio: 1/1)"
            srcSet="/assets/meadow-portrait-780.avif 780w, /assets/meadow-portrait-1170.avif 1170w, /assets/meadow-portrait-1560.avif 1560w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            media="(max-aspect-ratio: 1/1)"
            srcSet="/assets/meadow-portrait-780.webp 780w, /assets/meadow-portrait-1170.webp 1170w, /assets/meadow-portrait-1560.webp 1560w"
            sizes="100vw"
          />
          <source
            type="image/avif"
            media="(min-aspect-ratio: 1001/1000)"
            srcSet="/assets/meadow-768.avif 768w, /assets/meadow-1280.avif 1280w, /assets/meadow-1920.avif 1920w, /assets/meadow-2560.avif 2560w, /assets/meadow-3840.avif 3840w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            media="(min-aspect-ratio: 1001/1000)"
            srcSet="/assets/meadow-768.webp 768w, /assets/meadow-1280.webp 1280w, /assets/meadow-1920.webp 1920w, /assets/meadow-2560.webp 2560w, /assets/meadow-3840.webp 3840w"
            sizes="100vw"
          />
          <img
            className="backdrop-image"
            src="/assets/meadow-1920.webp"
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
};;

fs.writeFileSync('src/components/BackgroundScene.tsx', bg);
console.log('BackgroundScene.tsx restored');
