'use client';

// React Bits ShapeWaves, ported from WebGPU (vgpu) to WebGL2 so it runs in every
// modern browser and needs no native dependency at build time. Same props, same
// shaders, same ripple simulation.
import { useEffect, useRef, useState } from 'react';

import './ShapeWaves.css';

const SHAPE_MODES = { mixed: 0, squares: 1, circles: 2, triangles: 3 };
const MAX_DPR = 2;
const MAX_MASK_SIZE = 1024;
const NOISE_CELLS = 32;
const TIME_RATE = 0.1;
const SIMULATION_STEP = 1 / 60;
const WAVE_SPEED = 0.42;
const WAVE_FRICTION = 0.94;
const WAVE_DECAY = 0.972;
const SETTLED_THRESHOLD = 0.01;
const INTRO_BAND = 0.2;
const INTRO_WARP = 0.3;
const INTRO_JITTER = 0.16;
const INTRO_END = 1 + INTRO_WARP + INTRO_JITTER + INTRO_BAND;

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const NOISE_GLSL = `
vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289v4(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec3 fadeCurve(vec3 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float cnoise(vec3 P) {
  vec3 Pi0 = floor(P);
  vec3 Pi1 = Pi0 + vec3(1.0);
  Pi0 = mod289v3(Pi0);
  Pi1 = mod289v3(Pi1);
  vec3 Pf0 = fract(P);
  vec3 Pf1 = Pf0 - vec3(1.0);
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 * (1.0 / 7.0);
  vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(vec4(0.0), gx0) - 0.5);
  gy0 -= sz0 * (step(vec4(0.0), gy0) - 0.5);

  vec4 gx1 = ixy1 * (1.0 / 7.0);
  vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(vec4(0.0), gx1) - 0.5);
  gy1 -= sz1 * (step(vec4(0.0), gy1) - 0.5);

  vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
  vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
  vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
  vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
  vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
  vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
  vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
  vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;
  vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 f = fadeCurve(Pf0);
  vec4 nz = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), f.z);
  vec2 ny = mix(nz.xy, nz.zw, f.y);
  return 2.2 * mix(ny.x, ny.y, f.x);
}

float fbm(vec3 p) {
  float total = 0.0;
  float amplitude = 1.0;
  float weight = 0.0;
  float frequency = 1.0;
  for (int i = 0; i < 2; i++) {
    total += amplitude * cnoise(p * frequency);
    weight += amplitude;
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return total / weight;
}
`;

const SCENE_SHADER = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uResolution;
uniform vec4 uPlacement;
uniform vec4 uGrid;
uniform vec4 uField;
uniform vec4 uMotion;
uniform vec4 uColor;
uniform vec4 uHover;
uniform vec4 uBackground;
uniform sampler2D uMask;
uniform highp sampler2D uCharges;
out vec4 outColor;

const vec2 SEED = vec2(12.9898, 78.233);
const float GLOW_THRESHOLD = 0.6;
${NOISE_GLSL}

float sdIsoscelesTriangle(vec2 point, vec2 q) {
  vec2 p = vec2(abs(point.x), point.y);
  vec2 a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0);
  vec2 b = p - q * vec2(clamp(p.x / q.x, 0.0, 1.0), 1.0);
  float s = -sign(q.y);
  vec2 d = min(vec2(dot(a, a), s * (p.x * q.y - p.y * q.x)), vec2(dot(b, b), s * (p.y - q.y)));
  return -sqrt(d.x) * sign(d.y);
}

float shapeDistance(vec2 p, int shape, float c) {
  if (shape == 0) { return max(abs(p.x), abs(p.y)) - c; }
  if (shape == 1) { return length(p) - c; }
  return sdIsoscelesTriangle(vec2(p.x, p.y + c), vec2(c, 2.0 * c));
}

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 resolution = uResolution.xy;
  float cellPx = uGrid.x;
  float dotSize = uGrid.y;
  int mode = int(uGrid.z + 0.5);
  int cols = int(uGrid.w + 0.5);
  vec3 background = uBackground.rgb;
  bool toSurface = uHover.w < 0.5;
  vec4 empty = vec4(background, toSurface ? 1.0 : 0.0);

  vec2 pixel = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
  vec2 uv = pixel / resolution;
  vec2 origin = uPlacement.xy;
  int rows = int(uPlacement.z + 0.5);
  vec2 cell = floor((pixel - origin) / cellPx);
  if (cell.y < 0.0 || int(cell.y) >= rows || cell.x < 0.0 || int(cell.x) >= cols) {
    outColor = empty;
    return;
  }
  vec2 center = origin + (cell + 0.5) * cellPx;
  vec2 local = (pixel - center) / (cellPx * 0.5);
  vec2 cellUv = center / resolution;

  if (uMotion.z > 0.5 && textureLod(uMask, cellUv, 0.0).r > 0.5) {
    outColor = empty;
    return;
  }

  float level = 1.0;
  float fade = uMotion.w;
  if (fade > 0.0) {
    vec2 q = abs(uv * 2.0 - 1.0);
    float radius = pow(pow(q.x, 2.5) + pow(q.y, 2.5), 1.0 / 2.5) / pow(2.0, 1.0 / 2.5);
    level = 1.0 - smoothstep(max(0.0, 1.0 - fade * 2.2), 1.0, radius);
  }
  float noise = fbm(vec3((center + uMotion.xy) / uField.x + SEED, uField.w));
  float tone = clamp((noise * 0.5 + 0.5 - uField.y) * uField.z + 0.5, 0.0, 1.0);
  int band = int(min(tone, 0.999999) * 3.0);

  float charge = texelFetch(uCharges, ivec2(cell), 0).r;
  int stepped = (band + int(clamp(charge, 0.0, 0.999) * 3.0)) % 3;

  int shape = 2 - stepped;
  float size = dotSize;
  if (mode != 0) {
    shape = mode - 1;
    size = dotSize * mix(0.45, 1.0, float(stepped) / 2.0);
  }
  float introProgress = uPlacement.w;
  float front = 0.0;
  if (introProgress < ${INTRO_END.toFixed(2)}) {
    float radial = length((center - resolution * 0.5) / (resolution * 0.5)) * 0.70710678;
    float warp = cnoise(vec3(cellUv * vec2(3.2, 2.4) + SEED, 4.7)) * ${INTRO_WARP.toFixed(2)};
    float jitter = hash21(cell) * ${INTRO_JITTER.toFixed(2)};
    float spread = radial + warp + jitter + ${INTRO_WARP.toFixed(2)};
    float introBand = ${INTRO_BAND.toFixed(2)} * (0.6 + 0.8 * hash21(cell + vec2(17.0, 9.0)));
    float t = clamp((introProgress - spread) / introBand, 0.0, 1.0);
    if (t <= 0.0) {
      outColor = empty;
      return;
    }
    float back = t - 1.0;
    size = max(size * (1.0 + 2.70158 * back * back * back + 1.70158 * back * back), 0.02);
    front = 1.0 - smoothstep(0.0, 1.0, abs(introProgress - spread) / introBand);
  }
  float aa = 2.0 / cellPx;
  float coverage = smoothstep(aa, -aa, shapeDistance(local, shape, size));

  vec3 tint = mix(uColor.rgb, uHover.rgb, max(smoothstep(0.15, 0.85, charge), front * 0.35));

  vec3 rgb = mix(background, tint, coverage * level);
  if (toSurface) {
    outColor = vec4(rgb, 1.0);
    return;
  }
  float luminance = dot(tint * level, vec3(0.2126, 0.7152, 0.0722));
  float glow = max(0.0, (luminance - GLOW_THRESHOLD) / (1.0 - GLOW_THRESHOLD)) * coverage;
  outColor = vec4(rgb, glow);
}
`;

const BLUR_SHADER = `#version 300 es
precision highp float;
uniform vec4 uDirection;
uniform vec2 uSize;
uniform sampler2D uSource;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float sigma = uDirection.z;
  int radius = int(ceil(3.0 * sigma));
  vec3 sum = vec3(0.0);
  float weight = 0.0;
  for (int i = -radius; i <= radius; i++) {
    float offset = float(i);
    float w = exp(-(offset * offset) / (2.0 * sigma * sigma));
    vec4 s = textureLod(uSource, uv + offset * uDirection.xy, 0.0);
    sum += (uDirection.w > 0.5 ? s.rgb * s.a : s.rgb) * w;
    weight += w;
  }
  outColor = vec4(sum / weight, 1.0);
}
`;

const COMPOSITE_SHADER = `#version 300 es
precision highp float;
uniform float uStrength;
uniform vec2 uSize;
uniform sampler2D uScene;
uniform sampler2D uGlow;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec3 scene = textureLod(uScene, uv, 0.0).rgb;
  vec3 glow = textureLod(uGlow, uv, 0.0).rgb;
  outColor = vec4(scene + glow * uStrength, 1.0);
}
`;

const parseColor = (value, fallback) => {
  const source = typeof value === 'string' ? value.trim() : '';
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(source) || /^#?([\da-f]{6})$/i.exec(fallback);
  let hex = match[1];
  if (hex.length === 3) hex = hex.replace(/./g, char => char + char);
  return [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
};

const compileProgram = (gl, fragmentSource) => {
  const make = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`ShapeWaves shader error: ${log}`);
    }
    return shader;
  };
  const vertex = make(gl.VERTEX_SHADER, VERTEX);
  const fragment = make(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`ShapeWaves link error: ${gl.getProgramInfoLog(program)}`);
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
};

export default function ShapeWaves({
  text = '',
  fontFamily = 'Geist, "Geist Sans", system-ui, sans-serif',
  fontWeight = 500,
  textSize = 0.6,
  shapes = 'mixed',
  cellSize = 10,
  dotSize = 0.75,
  color = '#929292',
  hoverColor = '#ffffff',
  backgroundColor = '#000000',
  speed = 1,
  scale = 1,
  contrast = 1,
  brightness = 0.4,
  flow = 0,
  direction = 0,
  fade = 0.25,
  interactive = true,
  splashRadius = 40,
  splashStrength = 0.4,
  glow = 0.35,
  intro = true,
  introDuration = 1.6,
  introKey = 0,
  paused = false,
  onError,
  className = ''
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const settingsRef = useRef(null);
  const applySettingsRef = useRef(() => {});
  const applyMaskRef = useRef(() => {});
  const onErrorRef = useRef(onError);

  settingsRef.current = {
    text: String(text ?? ''),
    fontFamily,
    fontWeight,
    textSize,
    shapes,
    cellSize: Math.max(2, cellSize),
    dotSize,
    color,
    hoverColor,
    backgroundColor,
    speed,
    scale: Math.max(0.05, scale),
    contrast,
    brightness,
    flow,
    direction,
    fade,
    interactive,
    splashRadius,
    splashStrength,
    glow,
    intro,
    introDuration: Math.max(0.1, introDuration),
    introKey,
    paused
  };
  onErrorRef.current = onError;

  const settingsSignature = [
    shapes,
    cellSize,
    dotSize,
    color,
    hoverColor,
    backgroundColor,
    speed,
    scale,
    contrast,
    brightness,
    flow,
    direction,
    fade,
    interactive,
    splashRadius,
    splashStrength,
    glow,
    intro,
    introDuration,
    paused
  ].join('|');
  const maskSignature = [text, fontFamily, fontWeight, textSize].join('|');
  const replayRef = useRef(() => {});

  useEffect(() => {
    applySettingsRef.current();
  }, [settingsSignature]);

  useEffect(() => {
    applyMaskRef.current();
  }, [maskSignature]);

  useEffect(() => {
    if (introKey) replayRef.current();
  }, [introKey]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;

    let disposed = false;
    let failed = false;
    let frameId = 0;
    let lastFrameTime = 0;
    let time = 0;
    let drift = [0, 0];
    let dpr = 1;
    let visible = true;
    let presented = false;
    let cols = 1;
    let rows = 1;
    let cellPx = 10;
    let gridOrigin = [0, 0];
    let charges = new Float32Array(1);
    let heights = new Float32Array(1);
    let previousHeights = new Float32Array(1);
    let simulationBacklog = 0;
    let introStart = 0;
    let introProgress = INTRO_END;
    let introArmed = false;
    let chargesActive = false;
    let chargesDirty = true;
    let bounds = null;
    let resizeObserver;
    let visibilityObserver;
    let wakeRenderer = () => {};
    const pointer = { x: 0, y: 0, at: 0, inside: false };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const maskCanvas = document.createElement('canvas');
    const maskContext = maskCanvas.getContext('2d');
    const size = [1, 1];

    const handleWake = () => wakeRenderer();
    const invalidateBounds = () => {
      bounds = null;
    };
    const splash = (x, y, strength) => {
      const settings = settingsRef.current;
      const sigma = Math.max(0.5, ((settings.splashRadius * dpr) / cellPx) * 0.5);
      const reach = Math.ceil(sigma * 2.5);
      const centerCol = (x * dpr - gridOrigin[0]) / cellPx - 0.5;
      const centerRow = (y * dpr - gridOrigin[1]) / cellPx - 0.5;
      const minRow = Math.max(0, Math.floor(centerRow - reach));
      const maxRow = Math.min(rows - 1, Math.ceil(centerRow + reach));
      const minCol = Math.max(0, Math.floor(centerCol - reach));
      const maxCol = Math.min(cols - 1, Math.ceil(centerCol + reach));
      for (let row = minRow; row <= maxRow; row++) {
        const dy = row - centerRow;
        for (let col = minCol; col <= maxCol; col++) {
          const dx = col - centerCol;
          const bump = strength * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
          const index = row * cols + col;
          heights[index] = Math.min(1.2, heights[index] + bump);
        }
      }
      chargesActive = true;
    };

    const handlePointerMove = event => {
      if (!settingsRef.current.interactive) return;
      if (!bounds) bounds = root.getBoundingClientRect();
      const now = performance.now();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const inside = x >= 0 && y >= 0 && x <= bounds.width && y <= bounds.height;
      if (inside) {
        const elapsed = pointer.inside ? Math.max(8, now - pointer.at) : 16;
        const travelled = pointer.inside ? Math.hypot(x - pointer.x, y - pointer.y) : 0;
        const speed = (travelled / elapsed) * 1000;
        splash(x, y, Math.min(1, 0.22 + speed * 0.0006) * settingsRef.current.splashStrength);
        wakeRenderer();
      }
      pointer.x = x;
      pointer.y = y;
      pointer.at = now;
      pointer.inside = inside;
    };

    const measureSurface = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      return [Math.max(1, Math.round(canvas.clientWidth * dpr)), Math.max(1, Math.round(canvas.clientHeight * dpr))];
    };

    let gl;
    const resources = [];
    const reportFailure = error => {
      if (disposed || failed) return;
      failed = true;
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      applySettingsRef.current = () => {};
      applyMaskRef.current = () => {};
      setReady(false);
      onErrorRef.current?.(error instanceof Error ? error : new Error(String(error)));
    };

    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: 'low-power'
      });
      if (!gl) throw new Error('WebGL2 is not available');

      const scene = compileProgram(gl, SCENE_SHADER);
      const blur = compileProgram(gl, BLUR_SHADER);
      const composite = compileProgram(gl, COMPOSITE_SHADER);
      const vao = gl.createVertexArray();

      const makeTexture = (filter = gl.LINEAR) => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        resources.push(() => gl.deleteTexture(texture));
        return texture;
      };
      const makeTarget = () => {
        const texture = makeTexture();
        const framebuffer = gl.createFramebuffer();
        resources.push(() => gl.deleteFramebuffer(framebuffer));
        const t = { texture, framebuffer, size: [1, 1] };
        t.resize = ([w, h]) => {
          t.size = [w, h];
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        };
        return t;
      };

      const maskTexture = makeTexture();
      const chargeTexture = makeTexture(gl.NEAREST);
      const sceneTarget = makeTarget();
      const glowA = makeTarget();
      const glowB = makeTarget();
      const glowSize = s => [Math.max(1, Math.ceil(s[0] / 2)), Math.max(1, Math.ceil(s[1] / 2))];

      const params = {
        placement: [0, 0, 1, 0],
        grid: [10, 0.75, 0, 1],
        field: [320, 0.5, 2.8, 0],
        motion: [0, 0, 0, 0.25],
        color: [0.573, 0.573, 0.573, 1],
        hover: [1, 1, 1, 0],
        background: [0, 0, 0, 1]
      };
      let glowStrength = 0.7;

      const uploadCharges = () => {
        gl.bindTexture(gl.TEXTURE_2D, chargeTexture);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, cols, rows, 0, gl.RED, gl.FLOAT, charges);
        chargesDirty = false;
      };

      const glowEnabled = () => settingsRef.current.glow > 0;
      let lastIntro = false;

      const configureGrid = () => {
        const settings = settingsRef.current;
        const [width, height] = size;
        const nextCols = Math.max(1, Math.round(width / (settings.cellSize * dpr)));
        cellPx = width / nextCols;
        const nextRows = Math.max(1, Math.floor(height / cellPx));
        gridOrigin = [0, (height - nextRows * cellPx) / 2];
        if (nextCols === cols && nextRows === rows && charges.length === cols * rows) return;
        cols = nextCols;
        rows = nextRows;
        charges = new Float32Array(cols * rows);
        heights = new Float32Array(cols * rows);
        previousHeights = new Float32Array(cols * rows);
        chargesActive = false;
        chargesDirty = true;
      };

      const stepRipples = () => {
        const lastCol = cols - 1;
        const lastRow = rows - 1;
        let peak = 0;
        for (let row = 0; row < rows; row++) {
          const up = (row === 0 ? row : row - 1) * cols;
          const down = (row === lastRow ? row : row + 1) * cols;
          const base = row * cols;
          for (let col = 0; col < cols; col++) {
            const index = base + col;
            const left = base + (col === 0 ? col : col - 1);
            const right = base + (col === lastCol ? col : col + 1);
            const height = heights[index];
            const laplacian = heights[left] + heights[right] + heights[up + col] + heights[down + col] - 4 * height;
            const velocity = (height - previousHeights[index]) * WAVE_FRICTION;
            const next = (height + velocity + WAVE_SPEED * laplacian) * WAVE_DECAY;
            previousHeights[index] = next;
            const charge = Math.min(1, Math.max(0, next));
            charges[index] = charge;
            if (charge > peak) peak = charge;
          }
        }
        const swap = heights;
        heights = previousHeights;
        previousHeights = swap;
        return peak;
      };

      const updateCharges = deltaSeconds => {
        if (!chargesActive) return false;
        simulationBacklog = Math.min(simulationBacklog + deltaSeconds, SIMULATION_STEP * 4);
        let peak = 1;
        while (simulationBacklog >= SIMULATION_STEP) {
          simulationBacklog -= SIMULATION_STEP;
          peak = stepRipples();
        }
        if (peak < SETTLED_THRESHOLD) {
          heights.fill(0);
          previousHeights.fill(0);
          charges.fill(0);
          chargesActive = false;
        }
        chargesDirty = true;
        return chargesActive;
      };

      const isAnimating = () => {
        const settings = settingsRef.current;
        return visible && !document.hidden && !settings.paused && settings.speed > 0 && !reduceMotion.matches;
      };

      const drawScene = toSurface => {
        const u = scene.uniforms;
        gl.useProgram(scene.program);
        gl.uniform4f(u.uResolution, size[0], size[1], 1 / size[0], 1 / size[1]);
        gl.uniform4fv(u.uPlacement, params.placement);
        gl.uniform4fv(u.uGrid, params.grid);
        gl.uniform4fv(u.uField, params.field);
        gl.uniform4fv(u.uMotion, params.motion);
        gl.uniform4fv(u.uColor, params.color);
        gl.uniform4f(u.uHover, params.hover[0], params.hover[1], params.hover[2], toSurface ? 0 : 1);
        gl.uniform4fv(u.uBackground, params.background);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, maskTexture);
        gl.uniform1i(u.uMask, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, chargeTexture);
        gl.uniform1i(u.uCharges, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const drawBlur = (source, dest, direction) => {
        const u = blur.uniforms;
        gl.bindFramebuffer(gl.FRAMEBUFFER, dest.framebuffer);
        gl.viewport(0, 0, dest.size[0], dest.size[1]);
        gl.useProgram(blur.program);
        gl.uniform4fv(u.uDirection, direction);
        gl.uniform2f(u.uSize, dest.size[0], dest.size[1]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, source.texture);
        gl.uniform1i(u.uSource, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const draw = () => {
        if (chargesDirty) uploadCharges();
        gl.bindVertexArray(vao);
        gl.disable(gl.BLEND);
        if (!glowEnabled()) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, size[0], size[1]);
          drawScene(true);
          return;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, sceneTarget.framebuffer);
        gl.viewport(0, 0, size[0], size[1]);
        drawScene(false);
        const half = glowA.size;
        drawBlur(sceneTarget, glowA, [1 / half[0], 0, 4, 1]);
        drawBlur(glowA, glowB, [0, 1 / half[1], 4, 0]);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, size[0], size[1]);
        const u = composite.uniforms;
        gl.useProgram(composite.program);
        gl.uniform1f(u.uStrength, glowStrength);
        gl.uniform2f(u.uSize, size[0], size[1]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTarget.texture);
        gl.uniform1i(u.uScene, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, glowB.texture);
        gl.uniform1i(u.uGlow, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const render = now => {
        frameId = 0;
        if (disposed || failed) return;
        if (gl.isContextLost()) return;
        const settings = settingsRef.current;
        const deltaSeconds = lastFrameTime ? Math.min(0.1, (now - lastFrameTime) / 1000) : 0;
        lastFrameTime = now;
        const animating = isAnimating();
        if (animating) {
          time += deltaSeconds * TIME_RATE * settings.speed;
          const angle = (settings.direction * Math.PI) / 180;
          const distance = settings.flow * cellPx * deltaSeconds;
          drift = [drift[0] + Math.cos(angle) * distance, drift[1] + Math.sin(angle) * distance];
        }
        const hovering = visible && !document.hidden && updateCharges(deltaSeconds);
        if (introArmed) {
          introArmed = false;
          introStart = now;
          introProgress = 0;
        }
        const introPlaying = introProgress < INTRO_END;
        if (introPlaying) {
          introProgress = Math.min(INTRO_END, ((now - introStart) / 1000 / settings.introDuration) * INTRO_END);
        }
        params.placement = [gridOrigin[0], gridOrigin[1], rows, introProgress];
        params.field = [
          NOISE_CELLS * cellPx * settings.scale,
          0.5 - (settings.brightness - 0.5) * 0.4,
          2.8 * settings.contrast,
          time
        ];
        params.motion = [drift[0], drift[1], settings.text.trim() ? 1 : 0, settings.fade];
        try {
          draw();
        } catch (error) {
          reportFailure(error);
          return;
        }
        if (!presented) {
          presented = true;
          setReady(true);
        }
        if (animating || hovering || introPlaying) frameId = requestAnimationFrame(render);
        else lastFrameTime = 0;
      };

      wakeRenderer = () => {
        if (disposed || failed || frameId) return;
        frameId = requestAnimationFrame(render);
      };

      const drawMask = () => {
        const settings = settingsRef.current;
        const content = settings.text.trim();
        const [surfaceWidth, surfaceHeight] = size;
        const hasText = content.length > 0;
        const maskScale = hasText ? Math.min(1, MAX_MASK_SIZE / Math.max(surfaceWidth, surfaceHeight)) : 0;
        const maskWidth = hasText ? Math.max(1, Math.round(surfaceWidth * maskScale)) : 1;
        const maskHeight = hasText ? Math.max(1, Math.round(surfaceHeight * maskScale)) : 1;

        maskCanvas.width = maskWidth;
        maskCanvas.height = maskHeight;
        maskContext.fillStyle = '#000';
        maskContext.fillRect(0, 0, maskWidth, maskHeight);

        if (hasText) {
          let fontPx = Math.max(1, settings.textSize * maskHeight);
          maskContext.font = `${settings.fontWeight} ${fontPx}px ${settings.fontFamily}`;
          const measured = maskContext.measureText(content).width;
          const maxWidth = maskWidth * 0.9;
          if (measured > maxWidth) {
            fontPx = Math.max(1, (fontPx * maxWidth) / measured);
            maskContext.font = `${settings.fontWeight} ${fontPx}px ${settings.fontFamily}`;
          }
          maskContext.textAlign = 'center';
          maskContext.textBaseline = 'alphabetic';
          const metrics = maskContext.measureText(content);
          const x = (maskWidth + metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
          const y = (maskHeight + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
          maskContext.fillStyle = '#fff';
          maskContext.fillText(content, x, y);
        }

        gl.bindTexture(gl.TEXTURE_2D, maskTexture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
      };

      const applySettings = () => {
        if (disposed || failed) return;
        const settings = settingsRef.current;
        configureGrid();
        params.placement = [gridOrigin[0], gridOrigin[1], rows, introProgress];
        params.grid = [cellPx, Math.min(1, Math.max(0.1, settings.dotSize)), SHAPE_MODES[settings.shapes] ?? 0, cols];
        params.color = [...parseColor(settings.color, '#929292'), 1];
        params.hover = [...parseColor(settings.hoverColor, '#ffffff'), glowEnabled() ? 1 : 0];
        params.background = [...parseColor(settings.backgroundColor, '#000000'), 1];
        glowStrength = 2 * settings.glow;
        if (settings.intro !== lastIntro) {
          lastIntro = settings.intro;
          if (settings.intro && !reduceMotion.matches) introArmed = true;
        }
        if (!settings.interactive && chargesActive) {
          heights.fill(0);
          previousHeights.fill(0);
          charges.fill(0);
          chargesActive = false;
          chargesDirty = true;
        }
        wakeRenderer();
      };

      const applyMask = () => {
        if (disposed || failed) return;
        drawMask();
        applySettings();
        const settings = settingsRef.current;
        if (!settings.text.trim() || !document.fonts?.load) return;
        document.fonts
          .load(`${settings.fontWeight} 32px ${settings.fontFamily}`)
          .then(() => {
            if (disposed || failed) return;
            drawMask();
            wakeRenderer();
          })
          .catch(() => {});
      };

      const resize = () => {
        if (disposed || failed) return;
        invalidateBounds();
        const nextSize = measureSurface();
        size[0] = nextSize[0];
        size[1] = nextSize[1];
        if (canvas.width !== size[0]) canvas.width = size[0];
        if (canvas.height !== size[1]) canvas.height = size[1];
        sceneTarget.resize(size);
        const half = glowSize(size);
        glowA.resize(half);
        glowB.resize(half);
        drawMask();
        applySettings();
      };

      const onContextLost = event => {
        event.preventDefault();
        reportFailure(new Error('WebGL context lost'));
      };
      canvas.addEventListener('webglcontextlost', onContextLost);
      resources.push(() => canvas.removeEventListener('webglcontextlost', onContextLost));
      resources.push(() => {
        gl.deleteProgram(scene.program);
        gl.deleteProgram(blur.program);
        gl.deleteProgram(composite.program);
        gl.deleteVertexArray(vao);
      });

      applySettingsRef.current = applySettings;
      applyMaskRef.current = applyMask;
      replayRef.current = () => {
        if (disposed || failed || !settingsRef.current.intro || reduceMotion.matches) return;
        introArmed = true;
        wakeRenderer();
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(root);
      visibilityObserver = new IntersectionObserver(
        entries => {
          visible = entries.some(entry => entry.isIntersecting);
          if (visible) wakeRenderer();
        },
        { threshold: 0 }
      );
      visibilityObserver.observe(root);
      document.addEventListener('visibilitychange', handleWake);
      reduceMotion.addEventListener('change', handleWake);
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('scroll', invalidateBounds, { capture: true, passive: true });

      resize();
      applyMask();
    } catch (error) {
      reportFailure(error);
    }

    return () => {
      disposed = true;
      wakeRenderer = () => {};
      applySettingsRef.current = () => {};
      applyMaskRef.current = () => {};
      replayRef.current = () => {};
      document.removeEventListener('visibilitychange', handleWake);
      reduceMotion.removeEventListener('change', handleWake);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', invalidateBounds, { capture: true });
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      if (frameId) cancelAnimationFrame(frameId);
      if (gl && !gl.isContextLost()) resources.forEach(release => release());
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`shape-waves ${className}`}
      data-ready={ready}
      style={{ backgroundColor }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="shape-waves__canvas" />
    </div>
  );
}
