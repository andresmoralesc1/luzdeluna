"use client";

import * as React from "react";
import * as THREE from "three";

export type LunarPhaseKey =
  | "Luna Nueva"
  | "Cuarto Creciente"
  | "Luna Llena"
  | "Luna Menguante";

export type LunarJewelOrbitProps = {
  phase: LunarPhaseKey;
  height?: number | string;
  interactive?: boolean;
  onSelectJewel?: (category: "Relojería" | "Aretes & Colgantes" | "Brazaletes") => void;
  children?: React.ReactNode;
  className?: string;
};

const PHASE_LIGHTING: Record<
  LunarPhaseKey,
  { angleDeg: number; front: number; rimBoost: number }
> = {
  "Luna Nueva": { angleDeg: 158, front: -0.32, rimBoost: 0.36 },
  "Cuarto Creciente": { angleDeg: 140, front: 0.22, rimBoost: 0.16 },
  "Luna Llena": { angleDeg: 122, front: 0.92, rimBoost: 0.08 },
  "Luna Menguante": { angleDeg: -26, front: 0.14, rimBoost: 0.18 },
};

// Pre-allocated math helpers (zero per-frame GC)
const _targetLight = new THREE.Vector3();
const _currentLight = new THREE.Vector3();
const _beltNormal = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _camQuat = new THREE.Quaternion();
const _parentQuatInv = new THREE.Quaternion();
const _tiltEuler = new THREE.Euler();
const _tiltQuat = new THREE.Quaternion();

const COMMON_GLSL = /* glsl */ `
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y);
  return mix(a, b, u.z);
}
float planetShadow(vec3 p, vec3 lightDir) {
  float b = dot(p, lightDir);
  if (b > 0.0) return 1.0;
  float d = sqrt(max(dot(p, p) - b * b, 0.0));
  return smoothstep(0.95, 1.08, d);
}
`;

const BAKE_VERT = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const BAKE_FRAG = /* glsl */ `
uniform vec2 uSize;
uniform float uSeed;
const float PI = 3.14159265;
vec4 hash43(vec3 p) {
  vec4 p4 = fract(vec4(p.xyzx) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float craterLayer(vec3 p, float scale, float dens, float seed) {
  vec3 g = p * scale + seed;
  vec3 i = floor(g), f = g - i;
  float h = 0.0;
  for (int z = -1; z <= 1; z++)
  for (int y = -1; y <= 1; y++)
  for (int x = -1; x <= 1; x++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec4 rnd = hash43(i + o + seed * 1.37);
    if (rnd.w > dens) continue;
    float rad = 0.16 + 0.3 * fract(rnd.w * 91.7 + rnd.x * 3.1);
    vec3 c = o + 0.15 + rnd.xyz * 0.7;
    float q = length(f - c) / rad;
    if (q > 1.9) continue;
    float cav = q * q - 1.0;
    float rimX = min(q - 1.75, 0.0);
    float age = fract(rnd.x * 17.3 + rnd.y * 5.1);
    float rim = (0.18 + 0.3 * age) * rimX * rimX;
    float s = smax(cav, -0.3 - 0.2 * age, 0.3);
    s = smin(s, rim, 0.32);
    h += s * rad * (0.35 + 0.65 * age);
  }
  return h / scale;
}
float fbm(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise3(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return s;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float lon = (uv.x - 0.5) * 2.0 * PI;
  float lat = (uv.y - 0.5) * PI;
  vec3 d = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
  vec3 p = d + uSeed * 0.731;
  float mare = smoothstep(0.47, 0.61, fbm(p * 1.45 + 3.0)) * 0.58;
  float ridge = 1.0 - abs(fbm(p * 2.2 + 7.0) * 2.0 - 1.0);
  float terrain = (fbm(p * 4.0) - 0.5) * 0.065 + ridge * ridge * 0.032 + (fbm(p * 16.0) - 0.5) * 0.011;
  float cr = craterLayer(d, 2.6, 0.21, uSeed) * 1.25
           + craterLayer(d, 6.2, 0.34, uSeed + 7.0)
           + craterLayer(d, 13.5, 0.42, uSeed + 13.0)
           + craterLayer(d, 28.0, 0.45, uSeed + 29.0) * 0.85;
  float h = terrain * (1.0 - 0.68 * mare) + cr * (1.0 - 0.42 * mare) * 0.48;
  float albedo = 0.88 - 0.30 * mare + 0.09 * (fbm(p * 9.0) - 0.5) + 0.52 * clamp(-cr, 0.0, 0.05);
  gl_FragColor = vec4(h, clamp(albedo, 0.24, 1.0), 0.0, 1.0);
}
`;

const MOON_VERT = /* glsl */ `
varying vec3 vObj;
varying vec3 vWorld;
void main() {
  vObj = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const MOON_FRAG = /* glsl */ `
uniform sampler2D uSurf;
uniform vec3 uLight;
uniform vec3 uBeltN;
uniform float uRimBoost;
uniform mat3 uRot;
varying vec3 vObj;
varying vec3 vWorld;
const float PI = 3.14159265;

vec4 surf(vec3 d) {
  vec2 uv = vec2(atan(d.z, d.x) / (2.0 * PI) + 0.5, asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5);
  return texture2D(uSurf, uv);
}

void main() {
  vec3 d = normalize(vObj);
  vec3 a = abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t1 = normalize(cross(a, d));
  vec3 t2 = cross(d, t1);
  float e = 0.0024;
  vec4 s0 = surf(d);
  float h1 = surf(normalize(d + t1 * e)).r;
  float h2 = surf(normalize(d + t2 * e)).r;
  vec3 g = ((h1 - s0.r) * t1 + (h2 - s0.r) * t2) / e;

  vec3 n = normalize(uRot * normalize(d - 0.92 * g));
  vec3 ng = normalize(uRot * d);
  vec3 V = normalize(cameraPosition - vWorld);

  float cosi = max(dot(n, uLight), 0.0);
  float cosg = dot(ng, uLight);
  cosi *= smoothstep(-0.08, 0.18, cosg);
  float coso = max(dot(ng, V), 0.0);
  float ls = 2.0 * cosi / (cosi + coso + 0.06);
  float lit = mix(cosi, 0.5 * ls, 0.32);

  // Gossamer ring shadow band across lunar surface
  float shade = 1.0;
  float den = dot(uLight, uBeltN);
  if (abs(den) > 1e-3) {
    float t = -dot(vWorld, uBeltN) / den;
    if (t > 0.0) {
      vec3 q = vWorld + uLight * t;
      float rr = length(q);
      float band = (exp(-pow((rr - 1.66) / 0.24, 2.0)) * 0.24 + exp(-pow((rr - 2.06) / 0.14, 2.0)) * 0.14);
      shade = 1.0 - band;
    }
  }

  float fresnel = pow(1.0 - max(dot(ng, V), 0.0), 3.6);
  float rimLight = fresnel * (0.14 + uRimBoost * smoothstep(-0.6, 0.5, dot(ng, uLight) + 0.45));

  float albedo = s0.g;
  vec3 moonWarm = vec3(0.955, 0.945, 0.920);
  vec3 moonShadow = vec3(0.055, 0.062, 0.082);
  vec3 rimTint = vec3(0.86, 0.79, 0.66);

  float diffuse = albedo * (1.28 * lit * shade + 0.025);
  vec3 col = mix(moonShadow, moonWarm, clamp(diffuse, 0.0, 1.0)) + rimTint * rimLight;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Luminous silk-like orbital light veil with crisp astronomical hairlines & real moon shadow
const VEIL_VERT = /* glsl */ `
varying vec3 vLocal;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const VEIL_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uLight;
varying vec3 vLocal;
varying vec3 vWorld;

void main() {
  float r = length(vLocal.xz);
  float ang = atan(-vLocal.z, vLocal.x);

  float veil = exp(-pow((r - 1.72) / 0.34, 2.0)) * 0.16;
  float lineInner = exp(-pow((r - 1.56) / 0.0052, 2.0));
  float lineOuter = exp(-pow((r - 2.06) / 0.0042, 2.0));
  float lineMid   = exp(-pow((r - 1.80) / 0.0030, 2.0)) * 0.36;

  float waveA = 0.58 + 0.42 * sin(ang * 2.0 - uTime * 0.35);
  float waveB = 0.52 + 0.48 * cos(ang * 3.0 + uTime * 0.22);

  vec3 nPos = vec3(cos(ang - uTime * 0.05) * r, sin(ang - uTime * 0.05) * r, 0.5) * 2.6;
  float mist = smoothstep(0.28, 0.82, noise3(nPos) * 0.65 + noise3(nPos * 2.4 + 4.0) * 0.35);

  float sun = 0.14 + 0.86 * planetShadow(vWorld, uLight);

  vec3 gold = vec3(0.86, 0.72, 0.48);
  vec3 silver = vec3(0.90, 0.91, 0.95);

  vec3 col = vec3(0.0);
  col += mix(silver, gold, 0.55) * veil * (0.45 + 0.75 * mist) * waveB;
  col += gold * lineInner * 0.52 * waveA;
  col += silver * lineOuter * 0.32 * waveB;
  col += gold * lineMid * 0.28;

  col *= sun;
  float alpha = clamp(length(col) * 1.4, 0.0, 0.85);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

// Calibrated Czech seed-bead stardust particles (GPU Keplerian orbit + twinkle + moon shadow)
const SPARKLE_VERT = /* glsl */ `
attribute vec4 aOrbit;
attribute vec3 aColor;
attribute float aSeed;
uniform float uTime;
uniform float uPx;
uniform vec3 uLight;
varying vec3 vColor;
varying float vAlpha;

void main() {
  float r = aOrbit.x;
  float ang = aOrbit.y + uTime * 0.17 * pow(r, -1.5);
  float bob = sin(uTime * 0.65 + aSeed * 12.0) * 0.014;
  vec4 world = modelMatrix * vec4(cos(ang) * r, aOrbit.z + bob, -sin(ang) * r, 1.0);
  vec4 mv = viewMatrix * world;

  float px = aOrbit.w * uPx / max(-mv.z, 0.5);
  float twinkle = 0.52 + 0.48 * sin(uTime * (1.2 + aSeed * 1.8) + aSeed * 41.0);
  float sun = 0.12 + 0.88 * planetShadow(world.xyz, uLight);

  vColor = aColor;
  vAlpha = twinkle * sun * clamp(px * 0.45, 0.2, 1.0);
  gl_PointSize = clamp(px, 1.4, 7.5);
  gl_Position = projectionMatrix * mv;
}
`;

const SPARKLE_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.28, 0.0, d);
  float halo = smoothstep(0.5, 0.08, d) * 0.45;
  float intensity = core + halo;
  gl_FragColor = vec4(vColor * intensity * vAlpha, intensity * vAlpha);
}
`;

// Photorealistic 2.5D-in-3D Luxury Jewel Shader:
// - Seamless alpha cutout (no rectangular box)
// - Real lunar eclipse shadow from the 3D Moon
// - Dynamic directional rim & sweeping metallic specular shimmer
// - Subtle 4-point optical diamond sparkle + luminous hover aura
const PHOTO_JEWEL_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const PHOTO_JEWEL_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uLight;
uniform float uTime;
uniform float uHover;
uniform float uSeed;
uniform float uReady;
varying vec2 vUv;
varying vec3 vWorld;

void main() {
  if (uReady < 0.5) discard;

  vec4 tex = texture2D(uMap, vUv);
  float a = tex.a;

  // Soft golden aura halo that breathes gently around the jewel when hovered
  float distC = length(vUv - 0.5);
  float aura = exp(-distC * distC * 12.0) * (0.04 + 0.18 * uHover);

  if (a < 0.015 && aura < 0.008) discard;

  // Real eclipse shadow cast by the Moon + subtle directional phase warmth
  float shadow = planetShadow(vWorld, uLight);
  float sunFactor = mix(0.42, 1.08, shadow);

  // Subtle depth-based atmospheric clarity (front-of-moon jewels feel crisper & closer)
  float frontBoost = smoothstep(-2.4, 2.2, vWorld.z);
  float depthBrightness = mix(0.76, 1.06, frontBoost);

  // Sweeping diagonal metallic sheen across the brightest pixels of the real photograph
  float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
  float sweep = sin((vUv.x * 3.8 - vUv.y * 2.6) - uTime * 1.15 + uSeed * 6.28);
  float glintBand = pow(max(sweep, 0.0), 10.0) * smoothstep(0.42, 0.92, luma);
  vec3 sheenCol = vec3(1.0, 0.93, 0.78) * glintBand * (0.34 + 0.25 * uHover);

  // Subtle moonlight tint when passing through the Moon's dark eclipse umbra
  vec3 litRgb = tex.rgb * sunFactor * depthBrightness + sheenCol;
  vec3 umbraTint = mix(litRgb, litRgb * vec3(0.72, 0.80, 0.98), (1.0 - shadow) * 0.55);

  // Slight warm brightness lift on hover
  vec3 finalJewel = umbraTint * (1.0 + 0.14 * uHover);

  // Delicate optical 4-point star glint near the jewel's highlight zone
  vec2 gPos = vUv - vec2(0.56 + sin(uSeed * 9.0) * 0.06, 0.58 + cos(uSeed * 7.0) * 0.06);
  float gCore = exp(-dot(gPos, gPos) * 420.0);
  float gSpikes = (exp(-abs(gPos.y) * 95.0) * exp(-abs(gPos.x) * 16.0) +
                   exp(-abs(gPos.x) * 95.0) * exp(-abs(gPos.y) * 16.0)) * 0.65;
  float gTwinkle = pow(0.5 + 0.5 * sin(uTime * 1.85 + uSeed * 19.0), 3.0);
  float sparkle = (gCore + gSpikes) * gTwinkle * (0.28 + 0.48 * uHover) * shadow * smoothstep(0.1, 0.5, a);

  vec3 baseCol = mix(vec3(0.92, 0.78, 0.52), finalJewel, smoothstep(0.0, 0.22, a));
  vec3 outCol = baseCol + vec3(1.0, 0.96, 0.86) * sparkle;
  float outAlpha = clamp(a + aura * (1.0 - a) + sparkle * 0.85, 0.0, 1.0);

  if (outAlpha < 0.01) discard;
  gl_FragColor = vec4(outCol, outAlpha);
}
`;

function mulberry32(seed: number) {
  let a = (seed * 9973 + 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Extracts a razor-clean transparent cutout CanvasTexture from a pitch-black studio photo:
 * 1) BFS flood-fill from image borders removes 100% of exterior pitch-black void.
 * 2) Clean pure-black interior cavities (inside rings, cuffs, filigree) are also opened
 *    ONLY when a 3x3 neighborhood is uniformly pitch-black (preserving dark sapphire & leather!).
 * 3) Soft 1px alpha feather & fringe cleanup ensures crisp edges even in front of the bright Moon.
 */
function buildCutoutTextureFromImage(
  img: HTMLImageElement,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const SIZE = 512;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (ctx) {
    ctx.drawImage(img, 0, 0, SIZE, SIZE);
    const imgData = ctx.getImageData(0, 0, SIZE, SIZE);
    const data = imgData.data;
    const total = SIZE * SIZE;

    // 1 = transparent background, 0 = solid jewel
    const bgMask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const isBorderBlack = (idx: number) => {
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      return Math.max(r, g, b) <= 16 && r + g + b <= 36;
    };

    const enqueue = (idx: number) => {
      if (bgMask[idx] === 0 && isBorderBlack(idx)) {
        bgMask[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    // Seed flood-fill from all 4 outer borders
    for (let x = 0; x < SIZE; x++) {
      enqueue(x);
      enqueue((SIZE - 1) * SIZE + x);
    }
    for (let y = 0; y < SIZE; y++) {
      enqueue(y * SIZE);
      enqueue(y * SIZE + (SIZE - 1));
    }

    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cx = cur % SIZE;
      const cy = (cur - cx) / SIZE;
      if (cx > 0) enqueue(cur - 1);
      if (cx < SIZE - 1) enqueue(cur + 1);
      if (cy > 0) enqueue(cur - SIZE);
      if (cy < SIZE - 1) enqueue(cur + SIZE);
    }

    // 2) Open genuine pitch-black interior holes (ring center, filigree gaps, watch loop)
    // Only if pixel AND 5x5 surrounding block are near-zero black so dark leather/sapphire stay solid
    const holeSeeds: number[] = [];
    for (let y = 3; y < SIZE - 3; y += 2) {
      for (let x = 3; x < SIZE - 3; x += 2) {
        const idx = y * SIZE + x;
        if (bgMask[idx] === 1) continue;
        let allPureBlack = true;
        for (let dy = -2; dy <= 2 && allPureBlack; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const p = ((y + dy) * SIZE + (x + dx)) * 4;
            if (Math.max(data[p], data[p + 1], data[p + 2]) > 8) {
              allPureBlack = false;
              break;
            }
          }
        }
        if (allPureBlack) holeSeeds.push(idx);
      }
    }

    qHead = 0;
    qTail = 0;
    const isInteriorBlack = (idx: number) => {
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      return Math.max(r, g, b) <= 12 && r + g + b <= 26;
    };
    const enqueueHole = (idx: number) => {
      if (bgMask[idx] === 0 && isInteriorBlack(idx)) {
        bgMask[idx] = 1;
        queue[qTail++] = idx;
      }
    };
    for (const seed of holeSeeds) enqueueHole(seed);
    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cx = cur % SIZE;
      const cy = (cur - cx) / SIZE;
      if (cx > 0) enqueueHole(cur - 1);
      if (cx < SIZE - 1) enqueueHole(cur + 1);
      if (cy > 0) enqueueHole(cur - SIZE);
      if (cy < SIZE - 1) enqueueHole(cur + SIZE);
    }

    // 3) Compute soft anti-aliased alpha (smooth 3x3 boundary feather + luminance taper on fringe)
    const alphaBuf = new Uint8Array(total);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const idx = y * SIZE + x;
        if (bgMask[idx] === 1) {
          alphaBuf[idx] = 0;
          continue;
        }
        let bgNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= SIZE) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= SIZE) continue;
            if (bgMask[ny * SIZE + nx] === 1) bgNeighbors++;
          }
        }
        if (bgNeighbors === 0) {
          alphaBuf[idx] = 255;
        } else {
          // Soft edge pixel: taper smoothly based on luminance & neighbor coverage
          const p = idx * 4;
          const lum = Math.max(data[p], data[p + 1], data[p + 2]);
          const lumFactor = Math.min(1, Math.max(0, (lum - 8) / 42));
          const covFactor = 1 - bgNeighbors / 9.5;
          alphaBuf[idx] = Math.round(255 * Math.min(1, lumFactor * 0.72 + covFactor * 0.55));
        }
      }
    }

    for (let i = 0; i < total; i++) {
      data[i * 4 + 3] = alphaBuf[i];
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

type OrbitPhotoJewel = {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  orbitContainer: THREE.Group;
  radius: number;
  angle: number;
  yOffset: number;
  speed: number;
  swayPhase: number;
  baseScale: number;
  hoverVal: number;
  category: "Relojería" | "Aretes & Colgantes" | "Brazaletes";
  label: string;
};

export function LunarJewelOrbit({
  phase,
  height = "min(100svh, 880px)",
  interactive = true,
  onSelectJewel,
  children,
  className = "",
}: LunarJewelOrbitProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [generation, setGeneration] = React.useState(0);
  const [hoveredLabel, setHoveredLabel] = React.useState<string | null>(null);

  const phaseRef = React.useRef<LunarPhaseKey>(phase);
  phaseRef.current = phase;
  const onSelectRef = React.useRef(onSelectJewel);
  onSelectRef.current = onSelectJewel;

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x07080b, 1);

    let disposed = false;
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07080b);
    scene.fog = new THREE.FogExp2(0x07080b, 0.014);

    const FOV = 28;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 180);

    // ---- 1. Bake Lunar Crater & Maria Heightmap on GPU ----
    const BAKE_W = isSoftwareGl ? 768 : 1280;
    const BAKE_H = isSoftwareGl ? 384 : 640;
    const bakeTarget = keep(
      new THREE.WebGLRenderTarget(BAKE_W, BAKE_H, {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        generateMipmaps: false,
        depthBuffer: false,
      })
    );
    const quadGeo = keep(new THREE.BufferGeometry());
    quadGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    {
      const bakeMat = new THREE.ShaderMaterial({
        uniforms: {
          uSize: { value: new THREE.Vector2(BAKE_W, BAKE_H) },
          uSeed: { value: 11.42 },
        },
        vertexShader: BAKE_VERT,
        fragmentShader: COMMON_GLSL + BAKE_FRAG,
      });
      const bakeScene = new THREE.Scene();
      const tri = new THREE.Mesh(quadGeo, bakeMat);
      tri.frustumCulled = false;
      bakeScene.add(tri);
      renderer.setRenderTarget(bakeTarget);
      renderer.render(bakeScene, orthoCam);
      renderer.setRenderTarget(null);
      bakeMat.dispose();
    }

    // ---- 2. Sculptural Cratered Moon ----
    const initialLightCfg = PHASE_LIGHTING[phaseRef.current];
    const initRad = (initialLightCfg.angleDeg * Math.PI) / 180;
    _currentLight
      .set(Math.cos(initRad) * 0.92, Math.sin(initRad) * 0.92, initialLightCfg.front)
      .normalize();

    const moonMat = keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uSurf: { value: bakeTarget.texture },
          uLight: { value: _currentLight.clone() },
          uBeltN: { value: new THREE.Vector3(0, 1, 0) },
          uRimBoost: { value: initialLightCfg.rimBoost },
          uRot: { value: new THREE.Matrix3() },
        },
        vertexShader: MOON_VERT,
        fragmentShader: COMMON_GLSL + MOON_FRAG,
      })
    );

    const moonGeo = keep(new THREE.SphereGeometry(1, 128, 96));
    const moonAxis = new THREE.Group();
    moonAxis.rotation.set(-0.22, 0, 0.34);
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonAxis.add(moonMesh);
    scene.add(moonAxis);

    // ---- 3. Gossamer Multi-Plane Luxury Orbit ----
    const primaryOrbit = new THREE.Group();
    scene.add(primaryOrbit);

    const secondaryOrbit = new THREE.Group();
    scene.add(secondaryOrbit);

    const veilGeo = keep(new THREE.RingGeometry(1.24, 2.38, 192, 12));
    veilGeo.rotateX(-Math.PI / 2);
    const veilMat = keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLight: { value: _currentLight.clone() },
        },
        vertexShader: VEIL_VERT,
        fragmentShader: COMMON_GLSL + VEIL_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    primaryOrbit.add(new THREE.Mesh(veilGeo, veilMat));

    const secondaryVeilGeo = keep(new THREE.RingGeometry(1.76, 1.84, 160, 2));
    secondaryVeilGeo.rotateX(-Math.PI / 2);
    const secondaryVeilMat = keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLight: { value: _currentLight.clone() },
        },
        vertexShader: VEIL_VERT,
        fragmentShader:
          COMMON_GLSL +
          /* glsl */ `
          uniform float uTime;
          uniform vec3 uLight;
          varying vec3 vLocal;
          varying vec3 vWorld;
          void main() {
            float r = length(vLocal.xz);
            float ang = atan(-vLocal.z, vLocal.x);
            float arc = exp(-pow((r - 1.80) / 0.004, 2.0));
            float pulse = 0.45 + 0.55 * sin(ang * 2.0 + uTime * 0.25);
            float sun = 0.14 + 0.86 * planetShadow(vWorld, uLight);
            vec3 col = vec3(0.84, 0.72, 0.52) * arc * pulse * sun * 0.34;
            float a = clamp(length(col) * 1.4, 0.0, 0.6);
            if (a < 0.003) discard;
            gl_FragColor = vec4(col, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    secondaryOrbit.add(new THREE.Mesh(secondaryVeilGeo, secondaryVeilMat));

    // ---- 4. Luminous Calibrated Seed-Bead Stardust Ribbon ----
    const rand = mulberry32(88);
    const gauss = () => {
      const u = Math.max(rand(), 1e-6);
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };

    const SPARKLE_COUNT = 1600;
    const spOrbit = new Float32Array(SPARKLE_COUNT * 4);
    const spColor = new Float32Array(SPARKLE_COUNT * 3);
    const spSeed = new Float32Array(SPARKLE_COUNT);

    const beadPalette = [
      [0.95, 0.82, 0.58],
      [0.96, 0.94, 0.90],
      [0.76, 0.84, 0.94],
      [0.86, 0.69, 0.42],
    ];

    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const track = rand() < 0.58 ? 1.56 : 2.04;
      const r = Math.max(1.26, Math.min(2.34, track + gauss() * 0.16));
      const ang = rand() * Math.PI * 2;
      const y = gauss() * 0.048;
      const isPearl = rand() > 0.88;
      const size = isPearl ? 0.018 + rand() * 0.015 : 0.005 + rand() * 0.011;
      spOrbit.set([r, ang, y, size], i * 4);
      const tint = beadPalette[Math.floor(rand() * beadPalette.length)];
      spColor.set(tint, i * 3);
      spSeed[i] = rand();
    }

    const sparkleGeo = keep(new THREE.BufferGeometry());
    sparkleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(SPARKLE_COUNT * 3), 3)
    );
    sparkleGeo.setAttribute("aOrbit", new THREE.BufferAttribute(spOrbit, 4));
    sparkleGeo.setAttribute("aColor", new THREE.BufferAttribute(spColor, 3));
    sparkleGeo.setAttribute("aSeed", new THREE.BufferAttribute(spSeed, 1));

    const pxUniform = { value: 600 };
    const sparkleMat = keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPx: pxUniform,
          uLight: { value: _currentLight.clone() },
        },
        vertexShader: COMMON_GLSL + SPARKLE_VERT,
        fragmentShader: SPARKLE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
    sparklePoints.frustumCulled = false;
    primaryOrbit.add(sparklePoints);

    // ---- 5. Delicate, Photorealistic Macro Jewelry Cutouts in True 3D Orbit ----
    const placeholderTex = keep(
      new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat)
    );
    placeholderTex.needsUpdate = true;

    const cardGeo = keep(new THREE.PlaneGeometry(1, 1));
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const jewelSpecs: Array<{
      src: string;
      plane: "primary" | "secondary";
      radius: number;
      angle: number;
      y: number;
      scale: number;
      category: "Relojería" | "Aretes & Colgantes" | "Brazaletes";
      label: string;
    }> = [
      {
        src: "/media/orbit/crescent-pendant.webp",
        plane: "primary",
        radius: 1.56,
        angle: 0.25,
        y: 0.02,
        scale: 0.33,
        category: "Aretes & Colgantes",
        label: "Colgante Luna & Zafiro",
      },
      {
        src: "/media/orbit/steel-cuff.webp",
        plane: "primary",
        radius: 1.62,
        angle: 2.35,
        y: -0.02,
        scale: 0.34,
        category: "Brazaletes",
        label: "Brazalete Escultórico 316L",
      },
      {
        src: "/media/orbit/lunar-watch.webp",
        plane: "primary",
        radius: 1.66,
        angle: 4.45,
        y: 0.03,
        scale: 0.35,
        category: "Relojería",
        label: "Reloj Fase Lunar Cristal Mineral",
      },
      {
        src: "/media/orbit/solitaire-ring.webp",
        plane: "secondary",
        radius: 1.82,
        angle: 1.25,
        y: 0.02,
        scale: 0.3,
        category: "Aretes & Colgantes",
        label: "Anillo Solitario Diamante",
      },
      {
        src: "/media/orbit/pearl-medallion.webp",
        plane: "secondary",
        radius: 1.84,
        angle: 3.35,
        y: -0.01,
        scale: 0.33,
        category: "Aretes & Colgantes",
        label: "Medallón Estrella Nácar",
      },
      {
        src: "/media/orbit/gold-hoop.webp",
        plane: "secondary",
        radius: 1.8,
        angle: 5.45,
        y: 0.02,
        scale: 0.3,
        category: "Aretes & Colgantes",
        label: "Argolla Trenzada 18k & 316L",
      },
      {
        src: "/media/orbit/beaded-earring.webp",
        plane: "primary",
        radius: 2.06,
        angle: 2.95,
        y: -0.02,
        scale: 0.34,
        category: "Aretes & Colgantes",
        label: "Aretes Cascada Mostacilla Checa",
      },
      {
        src: "/media/orbit/link-bracelet.webp",
        plane: "primary",
        radius: 2.08,
        angle: 6.08,
        y: 0.01,
        scale: 0.35,
        category: "Brazaletes",
        label: "Pulsera Eslabones 316L & Zafiro",
      },
    ];

    const jewels: OrbitPhotoJewel[] = jewelSpecs.map((spec, idx) => {
      const mat = keep(
        new THREE.ShaderMaterial({
          uniforms: {
            uMap: { value: placeholderTex },
            uLight: { value: _currentLight.clone() },
            uTime: { value: 0 },
            uHover: { value: 0 },
            uSeed: { value: (idx + 1) * 0.37 },
            uReady: { value: 0 },
          },
          vertexShader: PHOTO_JEWEL_VERT,
          fragmentShader: COMMON_GLSL + PHOTO_JEWEL_FRAG,
          transparent: true,
          depthTest: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.scale.setScalar(spec.scale);
      mesh.renderOrder = 4;

      const container = spec.plane === "primary" ? primaryOrbit : secondaryOrbit;
      container.add(mesh);

      // Load high-resolution studio macro image and extract clean cutout alpha matte
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (disposed) return;
        const cutoutTex = keep(buildCutoutTextureFromImage(img, maxAniso));
        mat.uniforms.uMap.value = cutoutTex;
        mat.uniforms.uReady.value = 1;
      };
      img.src = spec.src;

      return {
        mesh,
        material: mat,
        orbitContainer: container,
        radius: spec.radius,
        angle: spec.angle,
        yOffset: spec.y,
        speed: 0.145 * Math.pow(spec.radius, -1.5),
        swayPhase: idx * 1.55,
        baseScale: spec.scale,
        hoverVal: 0,
        category: spec.category,
        label: spec.label,
      };
    });

    // ---- 6. Quiet Distant Starfield ----
    const STAR_COUNT = 190;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const z = rand() * 2 - 1;
      const a = rand() * Math.PI * 2;
      const q = Math.sqrt(1 - z * z);
      const dist = 58 + rand() * 38;
      starPositions[i * 3] = q * Math.cos(a) * dist;
      starPositions[i * 3 + 1] = z * dist;
      starPositions[i * 3 + 2] = q * Math.sin(a) * dist;
    }
    const starGeoBg = keep(new THREE.BufferGeometry());
    starGeoBg.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = keep(
      new THREE.PointsMaterial({
        color: 0xe6e2d8,
        size: 0.13,
        transparent: true,
        opacity: 0.36,
        sizeAttenuation: true,
        depthWrite: false,
      })
    );
    scene.add(new THREE.Points(starGeoBg, starMat));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ---- Sizing ----
    let cssW = 1;
    let cssH = 1;
    const resize = () => {
      cssW = Math.max(1, canvas.clientWidth);
      cssH = Math.max(1, canvas.clientHeight);
      const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(cssW, cssH, false);
      pxUniform.value = (cssH * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // ---- Pointer Interaction, Magnetic Hover Slowdown & Drag Orbit ----
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let parX = 0;
    let parY = 0;
    let targetParX = 0;
    let targetParY = 0;
    let hasPointer = false;
    let lastPointerTime = -10;
    let fling = 0;
    let tiltOffset = 0;
    let speedMultiplier = 1;
    let hoveredIdx = -1;
    let lastRaycastAt = 0;
    let dragState: { id: number; x: number; y: number; moved: boolean } | null = null;

    const INTERACTIVE_SEL =
      "a,button,input,textarea,select,label,[role=button],[data-interactive-ui]";

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = root.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = 1 - ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2;

      if (dragState && e.pointerId === dragState.id) {
        const dx = e.clientX - dragState.x;
        const dy = e.clientY - dragState.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) dragState.moved = true;
        fling = Math.max(-10, Math.min(10, fling + dx * 0.075));
        tiltOffset = Math.max(-22, Math.min(22, tiltOffset + dy * 0.09));
        dragState.x = e.clientX;
        dragState.y = e.clientY;
        return;
      }

      const targetEl = e.target as Element | null;
      if (targetEl && targetEl.closest?.(INTERACTIVE_SEL)) {
        if (hoveredIdx !== -1) {
          hoveredIdx = -1;
          setHoveredLabel(null);
        }
        return;
      }

      targetParX = Math.max(-1, Math.min(1, nx));
      targetParY = Math.max(-1, Math.min(1, ny));
      hasPointer = true;
      lastPointerTime = clock;

      const now = performance.now();
      if (now - lastRaycastAt > 50 && !isSoftwareGl) {
        lastRaycastAt = now;
        pointerNdc.set(nx, ny);
        raycaster.setFromCamera(pointerNdc, camera);
        let found = -1;
        let closestDist = Infinity;
        for (let i = 0; i < jewels.length; i++) {
          const hits = raycaster.intersectObject(jewels[i].mesh, false);
          if (hits.length > 0 && hits[0].distance < closestDist) {
            // Check uv distance from center so empty transparent corners don't trigger hover
            const uv = hits[0].uv;
            if (!uv || Math.hypot(uv.x - 0.5, uv.y - 0.5) < 0.42) {
              closestDist = hits[0].distance;
              found = i;
            }
          }
        }
        if (found !== hoveredIdx) {
          hoveredIdx = found;
          setHoveredLabel(found >= 0 ? jewels[found].label : null);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive || e.button > 0) return;
      const targetEl = e.target as Element | null;
      if (targetEl && targetEl.closest?.(INTERACTIVE_SEL)) return;
      dragState = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      root.setPointerCapture(e.pointerId);
      root.style.cursor = "grabbing";
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragState || e.pointerId !== dragState.id) return;
      const wasClick = !dragState.moved;
      dragState = null;
      root.style.cursor = "";
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);

      if (wasClick && hoveredIdx >= 0 && onSelectRef.current) {
        onSelectRef.current(jewels[hoveredIdx].category);
      }
    };

    const onPointerLeave = () => {
      if (!dragState) {
        hasPointer = false;
        if (hoveredIdx !== -1) {
          hoveredIdx = -1;
          setHoveredLabel(null);
        }
      }
    };

    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointerup", onPointerUp);
    root.addEventListener("pointercancel", onPointerUp);
    root.addEventListener("pointerleave", onPointerLeave);

    let frameId = 0;
    let isTimeout = false;
    const cancelLoop = () => {
      if (isTimeout) clearTimeout(frameId);
      else cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelLoop();
    };
    const onRestored = () => setGeneration((g) => g + 1);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    let onScreen = true;
    const shouldRun = () => onScreen && !document.hidden && !reduced;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            isTimeout = true;
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            isTimeout = true;
            frameId = window.setTimeout(cb, 80);
          }
        };
        isTimeout = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        isTimeout = true;
        frameId = window.setTimeout(cb, 90);
      }
    };

    let orbitTime = 9.5;
    let clock = 0;
    let lastNow = performance.now();
    let currentRim = initialLightCfg.rimBoost;

    const renderFrame = (dt: number) => {
      clock += dt;

      const targetSpeed = hoveredIdx >= 0 ? 0.14 : 1.0;
      speedMultiplier = THREE.MathUtils.damp(speedMultiplier, targetSpeed, 4.5, dt);

      orbitTime += dt * (0.45 * speedMultiplier + fling);
      fling = THREE.MathUtils.damp(fling, 0, dragState ? 1.2 : 1.7, dt);
      if (!dragState) {
        tiltOffset = THREE.MathUtils.damp(tiltOffset, 0, 1.3, dt);
      }

      // Smooth lunar phase light transition
      const targetCfg = PHASE_LIGHTING[phaseRef.current];
      const rad = (targetCfg.angleDeg * Math.PI) / 180;
      _targetLight
        .set(Math.cos(rad) * 0.92, Math.sin(rad) * 0.92, targetCfg.front)
        .normalize();
      _currentLight.lerp(_targetLight, 1 - Math.exp(-dt * 3.8)).normalize();
      currentRim = THREE.MathUtils.damp(currentRim, targetCfg.rimBoost, 3.8, dt);

      moonMat.uniforms.uLight.value.copy(_currentLight);
      moonMat.uniforms.uRimBoost.value = currentRim;
      veilMat.uniforms.uLight.value.copy(_currentLight);
      veilMat.uniforms.uTime.value = orbitTime;
      secondaryVeilMat.uniforms.uLight.value.copy(_currentLight);
      secondaryVeilMat.uniforms.uTime.value = orbitTime;
      sparkleMat.uniforms.uLight.value.copy(_currentLight);
      sparkleMat.uniforms.uTime.value = orbitTime;

      // Slow dignified moon rotation
      moonMesh.rotation.y = orbitTime * 0.025;
      moonMesh.updateMatrixWorld(true);
      moonMat.uniforms.uRot.value.setFromMatrix4(moonMesh.matrixWorld);

      // Update camera first so photorealistic jewels billboard smoothly with 2.5D tilt
      const isIdle = !hasPointer || clock - lastPointerTime > 4.2;
      const gx = isIdle ? 0.22 * Math.sin(clock * 0.14) : targetParX;
      const gy = isIdle ? 0.16 * Math.sin(clock * 0.19 + 0.7) : targetParY;
      parX = THREE.MathUtils.damp(parX, gx, 2.2, dt);
      parY = THREE.MathUtils.damp(parY, gy, 2.2, dt);

      const aspect = cssW / Math.max(cssH, 1);
      const isDesktop = aspect > 1.05;
      const sizeFactor = isDesktop ? 0.88 : 0.66;
      const tanHalf = Math.tan((FOV * Math.PI) / 360);
      const dist = (2.28 * cssH) / (tanHalf * sizeFactor * Math.min(cssW, cssH));

      const yaw = parX * 0.12;
      const pitch = parY * 0.07;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, 0, 0);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const cx = isDesktop ? 0.68 : 0.5;
      const cy = isDesktop ? 0.49 : 0.30;
      camera.projectionMatrix.elements[8] = -(cx - 0.5) * 2;
      camera.projectionMatrix.elements[9] = -(0.5 - cy) * 2;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.updateMatrixWorld();
      _camQuat.copy(camera.quaternion);

      // Primary and gently-inclined secondary orbital planes
      const baseTiltDeg = 22 + tiltOffset;
      primaryOrbit.rotation.set(
        (baseTiltDeg * Math.PI) / 180,
        0,
        (22 * Math.PI) / 180,
        "ZXY"
      );
      primaryOrbit.updateMatrixWorld();

      secondaryOrbit.rotation.set(
        ((baseTiltDeg - 13) * Math.PI) / 180,
        0,
        (10 * Math.PI) / 180,
        "ZXY"
      );
      secondaryOrbit.updateMatrixWorld();

      _beltNormal.set(0, 1, 0).applyQuaternion(primaryOrbit.quaternion);
      moonMat.uniforms.uBeltN.value.copy(_beltNormal);

      // Update photorealistic orbiting jewels with 2.5D lenticular tilt & true depth sorting
      for (let i = 0; i < jewels.length; i++) {
        const j = jewels[i];
        const ang = j.angle + orbitTime * j.speed;
        const bob = Math.sin(clock * 0.9 + j.swayPhase) * 0.028;
        j.mesh.position.set(
          Math.cos(ang) * j.radius,
          j.yOffset + bob,
          -Math.sin(ang) * j.radius
        );

        // Counter-rotate container quaternion so each jewel stays gracefully upright facing camera,
        // then add subtle 2.5D perspective tilt as it sweeps around the Moon
        _parentQuatInv.copy(j.orbitContainer.quaternion).invert();
        const isHov = i === hoveredIdx;
        const lenticularYaw = isHov ? 0 : Math.cos(ang) * 0.28 + parX * 0.14;
        const lenticularPitch = isHov ? 0 : Math.sin(clock * 0.6 + j.swayPhase) * 0.1 - parY * 0.09;
        const gentleSwayZ = Math.sin(clock * 0.5 + j.swayPhase) * 0.06;
        _tiltEuler.set(lenticularPitch, lenticularYaw, gentleSwayZ, "YXZ");
        _tiltQuat.setFromEuler(_tiltEuler);

        j.mesh.quaternion.copy(_parentQuatInv).multiply(_camQuat).multiply(_tiltQuat);

        // Smooth hover scale & luminous aura transition
        j.hoverVal = THREE.MathUtils.damp(j.hoverVal, isHov ? 1 : 0, 7.5, dt);
        const targetScale = j.baseScale * (1 + 0.28 * j.hoverVal);
        j.mesh.scale.setScalar(targetScale);

        // Sort renderOrder dynamically by view-space Z so foreground jewels cleanly overlap background ones
        j.mesh.getWorldPosition(_worldPos);
        j.mesh.renderOrder = _worldPos.z > 0 ? 5 : 2;

        j.material.uniforms.uLight.value.copy(_currentLight);
        j.material.uniforms.uTime.value = clock;
        j.material.uniforms.uHover.value = j.hoverVal;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      frameId = 0;
      if (!shouldRun()) return;
      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      renderFrame(dt);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        isTimeout = false;
        frameId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (shouldRun() && !frameId) {
        lastNow = performance.now();
        isTimeout = false;
        frameId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) cancelLoop();
      else wake();
    });
    io.observe(root);

    const onVis = () => {
      if (document.hidden) cancelLoop();
      else wake();
    };
    document.addEventListener("visibilitychange", onVis);

    if (reduced) {
      renderFrame(0.016);
    } else {
      wake();
    }

    return () => {
      disposed = true;
      cancelLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointerup", onPointerUp);
      root.removeEventListener("pointercancel", onPointerUp);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.style.cursor = "";
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      for (const d of disposables) d.dispose();
      renderer.dispose();
    };
  }, [interactive, reduced, generation]);

  const cssHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <section
      ref={rootRef}
      className={`relative isolate w-full overflow-hidden bg-[#07080B] text-[#F3F1EC] ${className}`}
      style={{
        height: cssHeight,
        cursor: interactive && !reduced ? (hoveredLabel ? "pointer" : "grab") : undefined,
        touchAction: interactive ? "pan-y" : undefined,
      }}
      aria-label="Luna interactiva en 3D con joyas minimalistas en órbita"
    >
      {failed ? (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 68% 48%, rgba(243,241,236,0.92), rgba(200,164,100,0.18) 16%, rgba(7,8,11,0) 34%), radial-gradient(40% 10% at 68% 48%, rgba(200,164,100,0.22), transparent 70%)",
          }}
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full"
        />
      )}

      {/* Subtle directional vignette on desktop & stronger bottom scrim on mobile */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07080B]/92 via-[#07080B]/44 to-transparent lg:via-[#07080B]/18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#07080B] via-[#07080B]/80 to-transparent lg:h-36 lg:via-[#07080B]/25"
      />

      {/* Sculpted obsidian hover jewel capsule */}
      {hoveredLabel && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute right-6 top-24 z-20 hidden rounded-full border border-[#DFC086]/40 bg-[#0C0F17]/95 px-4 py-2 text-xs text-[#F8F5EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_16px_36px_-10px_rgba(0,0,0,0.9)] sm:block"
        >
          <span className="text-[#DFC086]">En órbita</span>
          <span className="mx-2 text-white/25" aria-hidden="true">
            ·
          </span>
          <span className="font-medium">{hoveredLabel}</span>
          <span className="mx-2 text-white/25" aria-hidden="true">
            ·
          </span>
          <span className="text-[#A3A6B4]">Clic para explorar</span>
        </div>
      )}

      {children ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </section>
  );
}
