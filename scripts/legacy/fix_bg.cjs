const fs = require('fs');
const lines = [
  \"import React, { useEffect, useRef, useState } from 'react';\",
  \"\",
  \"interface BackgroundSceneProps {\",
  \"  pointerRef: React.MutableRefObject<{\",
  \"    x: number;\",
  \"    y: number;\",
  \"    vx: number;\",
  \"    vy: number;\",
  \"    active: boolean;\",
  \"    tapPulseAt: number;\",
  \"    tapX: number;\",
  \"    tapY: number;\",
  \"    impulseAt: number;\",
  \"    impulseX: number;\",
  \"    impulseY: number;\",
  \"    impulseDirX: number;\",
  \"    impulseDirY: number;\",
  \"    impulseStrength: number;\",
  \"    holding: boolean;\",
  \"    holdStartedAt: number;\",
  \"    skyShift: number;\",
  \"  }>;\",
  \"}\",
  \"\",
  \"const VERT_SRC = \",
  \"#version 300 es\n\" + 
  \"precision highp float;\n\" + 
  \"in vec2 a_pos;\n\" + 
  \"out vec2 v_uv;\n\" + 
  \"void main() {\n\" + 
  \"  v_uv = a_pos * 0.5 + 0.5;\n\" + 
  \"  v_uv.y = 1.0 - v_uv.y;\n\" + 
  \"  gl_Position = vec4(a_pos, 0.0, 1.0);\n\" + 
  \"}\";\",
  \"\",
  \"const FRAG_SRC = \",
  \"#version 300 es\n\" + 
  \"precision highp float;\n\" + 
  \"\n\" + 
  \"uniform sampler2D u_tex;\n\" + 
  \"uniform vec2 u_resolution;\n\" + 
  \"uniform vec2 u_texSize;\n\" + 
  \"uniform float u_time;\n\" + 
  \"uniform vec2 u_pointer;\n\" + 
  \"uniform vec2 u_pointerVel;\n\" + 
  \"uniform float u_pointerActive;\n\" + 
  \"uniform vec2 u_tapPos;\n\" + 
  \"uniform float u_tapAge;\n\" + 
  \"uniform float u_impulseAge;\n\" + 
  \"uniform vec2 u_impulsePos;\n\" + 
  \"uniform vec2 u_impulseDir;\n\" + 
  \"uniform float u_impulseStrength;\n\" + 
  \"uniform float u_holdGust;\n\" + 
  \"uniform float u_octaves;\n\" + 
  \"uniform vec2 u_skyShift;\n\" + 
  \"\n\" + 
  \"in vec2 v_uv;\n\" + 
  \"out vec4 outColor;\n\" + 
  \"\n\" + 
  \"float hash(vec2 p) {\n\" + 
  \"  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);\n\" + 
  \"}\n\" + 
  \"\n\" + 
  \"float noise(vec2 p) {\n\" + 
  \"  vec2 i = floor(p);\n\" + 
  \"  vec2 f = fract(p);\n\" + 
  \"  vec2 u = f * f * (3.0 - 2.0 * f);\n\" + 
  \"  return mix(\n\" + 
  \"    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),\n\" + 
  \"    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),\n\" + 
  \"    u.y\n\" + 
  \"  );\n\" + 
  \"}\n\" + 
  \"\n\" + 
  \"float fbm2(vec2 p) {\n\" + 
  \"  float v = 0.0;\n\" + 
  \"  v += 0.65 * noise(p);\n\" + 
  \"  v += 0.35 * noise(p * 2.07 + vec2(13.1, 7.7));\n\" + 
  \"  return v - 0.5;\n\" + 
  \"}\n\" + 
  \"\n\" + 
  \"float fbm1(vec2 p) {\n\" + 
  \"  return noise(p) - 0.5;\n\" + 
  \"}\n\" + 
  \"\n\" + 
  \"void main() {\n\" + 
  \"  float canvasAspect = u_resolution.x / max(u_resolution.y, 1.0);\n\" + 
  \"  float texAspect = u_texSize.x / max(u_texSize.y, 1.0);\n\" + 
  \"  vec2 scale = vec2(1.0);\n\" + 
  \"  if (canvasAspect > texAspect) {\n\" + 
  \"    scale.y = texAspect / canvasAspect;\n\" + 
  \"  } else {\n\" + 
  \"    scale.x = canvasAspect / texAspect;\n\" + 
  \"  }\n\" + 
  \"  vec2 uv = (v_uv - vec2(0.5, 0.60)) * scale + vec2(0.5, 0.60);\n\" + 
  \"\n\" + 
  \"  float hillCrest = 0.43 + 0.07 * pow(abs(v_uv.x - 0.52) * 2.0, 1.6);\n\" + 
  \"  float grassMask = smoothstep(hillCrest - 0.03, hillCrest + 0.14, v_uv.y);\n\" + 
  \"  float depthWeight = grassMask * mix(0.38, 1.0, smoothstep(hillCrest, 1.0, v_uv.y));\n\" + 
  \"\n\" + 
  \"  vec2 windDir = normalize(vec2(1.0, -0.18));\n\" + 
  \"  vec2 disp = vec2(0.0);\n\" + 
  \"  float gust = 0.0;\n\" + 
  \"  float flutter = 0.0;\n\" + 
  \"  if (grassMask > 0.01) {\n\" + 
  \"    vec2 windUv = v_uv * vec2(7.5, 5.2) - windDir * (u_time * 0.62);\n\" + 
  \"    if (u_octaves < 1.5) {\n\" + 
  \"      gust = fbm1(windUv * 0.55);\n\" + 
  \"      flutter = fbm1(v_uv * vec2(16.0, 11.0) - windDir * (u_time * 1.45));\n\" + 
  \"    } else {\n\" + 
  \"      gust = fbm2(windUv * 0.55);\n\" + 
  \"      flutter = fbm2(v_uv * vec2(16.0, 11.0) - windDir * (u_time * 1.45));\n\" + 
  \"    }\n\" + 
  \"    disp = vec2(\n\" + 
  \"      (gust * 0.0055 + flutter * 0.0022),\n\" + 
  \"      (gust * 0.0014 - flutter * 0.0009)\n\" + 
  \"    ) * depthWeight;\n\" + 
  \"    disp += windDir * u_holdGust * (0.005 + 0.004 * flutter) * depthWeight;\n\" + 
  \"  }\n\" + 
  \"\n\" + 
  \"  if (u_pointerActive > 0.01) {\n\" + 
  \"    vec2 ptrUv = u_pointer * 0.5 + 0.5;\n\" + 
  \"    vec2 diff = v_uv - ptrUv;\n\" + 
  \"    diff.x *= canvasAspect;\n\" + 
  \"    float d = length(diff);\n\" + 
  \"    float pushFalloff = exp(-d * d * 28.0) * grassMask;\n\" + 
  \"    vec2 pushDir = normalize(diff + vec2(0.0001));\n\" + 
  \"    disp += (pushDir * 0.0045 + u_pointerVel * 0.0025) * pushFalloff * u_pointerActive;\n\" + 
  \"  }\n\" + 
  \"\n\" + 
  \"  if (u_impulseAge >= 0.0 && u_impulseAge < 1.4) {\n\" + 
  \"    vec2 impDiff = v_uv - u_impulsePos;\n\" + 
  \"    impDiff.x *= canvasAspect;\n\" + 
  \"    float impD = length(impDiff);\n\" + 
  \"    float impRingArg = (impD - u_impulseAge * 0.42) * 15.0;\n\" + 
  \"    float ringGauss = exp(-impRingArg * impRingArg) * exp(-u_impulseAge * 2.3) * u_impulseStrength;\n\" + 
  \"    disp += (normalize(impDiff + vec2(0.0001)) + u_impulseDir * 0.7) * ringGauss * 0.011 * (0.3 + 0.7 * grassMask);\n\" + 
  \"  }\n\" + 
  \"\n\" + 
  \"  vec2 sampleUvRaw = uv + disp;\n\" + 
  \"  float skyWeight = 1.0 - grassMask;\n\" + 
  \"  sampleUvRaw.x += (u_skyShift.x + sin(u_time * 0.07) * 0.0015) * skyWeight;\n\" + 
  \"  float mx = 1.0 - abs(1.0 - 2.0 * fract(sampleUvRaw.x * 0.5));\n\" + 
  \"  vec2 sampleUv = vec2(mx, clamp(sampleUvRaw.y, 0.001, 0.999));\n\" + 
  \"  outColor = texture(u_tex, sampleUv);\n\" + 
  \"}\";\",
  // ... rest of file
];
fs.writeFileSync('src/components/BackgroundScene.tsx', lines.join('\n'));
console.log('BackgroundScene.tsx fixed');
