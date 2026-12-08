"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useTheme } from "./useTheme";

/*
  A particle moon in plain WebGL. Roughly 15k points sit on a sphere with maria and
  craters baked into their brightness, a soft terminator follows the light, dust drifts
  off the limb and a few stars twinkle behind it. Scroll progress moves the light, so the
  moon runs through its phases as the principles change.
*/

const MOON_POINTS = 22000;
const DUST_POINTS = 2200;
const STAR_POINTS = 240;

const VERT = `
attribute float aKind;
attribute vec3 aPos;
attribute vec2 aData;
uniform float uTime;
uniform float uRot;
uniform float uTilt;
uniform vec3 uLight;
uniform float uRadius;
uniform vec2 uView;
uniform float uPx;
uniform float uIntro;
varying float vAlpha;

vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }

void main() {
  vec2 screen;
  float alpha;
  float size;
  if (aKind < 0.5) {
    vec3 n = rotX(rotY(aPos, uRot), uTilt);
    float facing = step(0.0, n.z);
    float diff = dot(n, uLight);
    float lit = smoothstep(-0.06, 0.38, diff);
    float limb = 0.5 + 0.5 * sqrt(max(n.z, 0.0));
    float shade = min(1.0, aData.x * (0.06 + 0.94 * lit) * limb * 1.55);
    float intro = smoothstep(0.0, 1.0, uIntro * 1.6 - (1.0 - n.z) * 0.6);
    alpha = shade * facing * intro;
    screen = n.xy * uRadius * (0.96 + 0.04 * intro);
    size = uPx * (0.85 + 0.55 * aData.y);
  } else if (aKind < 1.5) {
    float life = fract(uTime * aPos.y + aPos.z);
    float ang = aPos.x + life * 0.35 * (aData.y > 0.5 ? 1.0 : -1.0);
    vec2 dir = vec2(cos(ang), sin(ang));
    float r = 1.015 + life * life * aData.x;
    screen = dir * r * uRadius;
    vec2 lxy = uLight.xy;
    float sideAmt = clamp(length(lxy) * 2.0, 0.0, 1.0);
    float side = mix(1.0, smoothstep(-0.35, 0.7, dot(dir, lxy / max(length(lxy), 1e-3))), sideAmt);
    float bright = 0.35 + 0.65 * clamp(uLight.z * 0.5 + 0.5, 0.0, 1.0);
    alpha = pow(1.0 - life, 1.6) * smoothstep(0.0, 0.08, life) * 0.55 * side * bright * uIntro;
    size = uPx * (0.7 + 0.5 * aData.y);
  } else {
    screen = aPos.xy * uView * 0.5;
    alpha = aData.x * (0.55 + 0.45 * sin(uTime * aData.y + aPos.z * 6.2831)) * uIntro;
    size = uPx * 0.9;
  }
  vAlpha = alpha;
  gl_Position = vec4(screen / (uView * 0.5), 0.0, 1.0);
  gl_PointSize = alpha > 0.002 ? size : 0.0;
}
`;

const FRAG = `
precision mediump float;
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float soft = 1.0 - smoothstep(0.32, 0.5, d);
  gl_FragColor = vec4(uColor, vAlpha * soft);
}
`;

// Small deterministic random so the moon looks the same on every visit.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w
  );
}

function fbm(x: number, y: number, z: number) {
  let total = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < 4; i++) {
    total += amp * valueNoise(x * freq, y * freq, z * freq);
    amp *= 0.5;
    freq *= 2.03;
  }
  return total;
}

function buildGeometry() {
  const rand = mulberry32(7);
  const total = MOON_POINTS + DUST_POINTS + STAR_POINTS;
  const kind = new Float32Array(total);
  const pos = new Float32Array(total * 3);
  const data = new Float32Array(total * 2);

  const craters = Array.from({ length: 70 }, () => {
    const z = rand() * 2 - 1;
    const t = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - z * z);
    const big = rand() < 0.15;
    return {
      c: [r * Math.cos(t), r * Math.sin(t), z],
      radius: big ? 0.12 + rand() * 0.1 : 0.03 + rand() * 0.07,
      depth: 0.12 + rand() * 0.16,
    };
  });

  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < MOON_POINTS; i++) {
    const y = 1 - ((i + 0.5) / MOON_POINTS) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i + (rand() - 0.5) * 0.4;
    let x = Math.cos(theta) * r;
    let z = Math.sin(theta) * r;
    let yy = y + (rand() - 0.5) * 0.006;
    const len = Math.hypot(x, yy, z);
    x /= len;
    yy /= len;
    z /= len;

    let albedo = 0.82 + (rand() - 0.5) * 0.12;
    const mare = fbm(x * 1.7 + 3.1, yy * 1.7 + 1.3, z * 1.7 + 5.7);
    albedo *= 1 - 0.5 * smooth(0.5, 0.62, mare);
    albedo *= 0.92 + 0.16 * fbm(x * 6 + 11, yy * 6 + 7, z * 6 + 2);
    for (const cr of craters) {
      const d = Math.acos(Math.min(1, Math.max(-1, x * cr.c[0] + yy * cr.c[1] + z * cr.c[2])));
      if (d > cr.radius * 1.3) continue;
      const t = d / cr.radius;
      if (t < 0.82) albedo *= 1 - cr.depth * (1 - t * 0.4);
      else if (t < 1.18) albedo *= 1 + 0.28 * (1 - Math.abs(t - 1) / 0.18);
    }

    kind[i] = 0;
    pos.set([x, yy, z], i * 3);
    data.set([Math.min(1, Math.max(0.08, albedo)), rand()], i * 2);
  }

  for (let j = 0; j < DUST_POINTS; j++) {
    const i = MOON_POINTS + j;
    kind[i] = 1;
    pos.set([rand() * Math.PI * 2, 0.025 + rand() * 0.06, rand()], i * 3);
    data.set([0.12 + Math.pow(rand(), 2) * 0.55, rand()], i * 2);
  }

  for (let j = 0; j < STAR_POINTS; j++) {
    const i = MOON_POINTS + DUST_POINTS + j;
    kind[i] = 2;
    let sx = rand() * 2 - 1;
    let sy = rand() * 2 - 1;
    if (Math.hypot(sx, sy) < 0.75) {
      sx *= 1.6;
      sy *= 1.6;
    }
    pos.set([sx, sy, rand()], i * 3);
    data.set([0.08 + rand() * 0.3, 0.6 + rand() * 1.8], i * 2);
  }

  return { kind, pos, data, total };
}

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function parseRgb(value: string): [number, number, number] {
  const m = value.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return [0.95, 0.94, 0.92];
  return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
}

type Props = { progressRef: MutableRefObject<number> };

export default function Moon({ progressRef }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef<[number, number, number]>([0.95, 0.94, 0.92]);
  const [theme] = useTheme();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    colorRef.current = parseRgb(getComputedStyle(el).color);
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const geo = buildGeometry();
    const bind = (name: string, arr: Float32Array, size: number) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buf;
    };
    const buffers = [bind("aKind", geo.kind, 1), bind("aPos", geo.pos, 3), bind("aData", geo.data, 2)];

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uTime = u("uTime"), uRot = u("uRot"), uTilt = u("uTilt"), uLight = u("uLight");
    const uRadius = u("uRadius"), uView = u("uView"), uPx = u("uPx"), uIntro = u("uIntro"), uColor = u("uColor");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 1, h = 1, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(wrap.clientWidth * dpr));
      h = Math.max(1, Math.round(wrap.clientHeight * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = false;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(wrap);

    let raf = 0;
    let last = 0;
    let time = 0;
    let intro = reduce ? 1 : 0;
    let phase = -1.9;
    let rot = 0.6;

    const frame = (now: number) => {
      raf = 0;
      const raw = last ? (now - last) / 1000 : 1 / 60;
      const dt = Math.min(0.05, raw);
      last = now;
      if (!reduce) time += dt;
      if (visible) intro = Math.min(1, intro + Math.min(0.5, raw) / 2.2);

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));
      if (!reduce) rot += dt * 0.05;

      // Crescent, half, full, half, crescent as you scroll through the five principles.
      const target = -1.95 + progressRef.current * 3.9;
      phase += (target - phase) * (1 - Math.exp(-dt * 4));
      const lx = Math.sin(phase), lz = Math.cos(phase), ly = 0.18;
      const ll = Math.hypot(lx, ly, lz);

      const radius = Math.min(w, h) * 0.37;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uRot, rot + pointer.x * 0.35);
      gl.uniform1f(uTilt, 0.22 + pointer.y * 0.18);
      gl.uniform3f(uLight, lx / ll, ly / ll, lz / ll);
      gl.uniform1f(uRadius, radius);
      gl.uniform2f(uView, w, h);
      gl.uniform1f(uPx, Math.max(1.8, 2.0 * dpr * Math.min(1.25, Math.max(0.8, radius / (200 * dpr)))));
      gl.uniform1f(uIntro, intro);
      gl.uniform3fv(uColor, colorRef.current);
      gl.drawArrays(gl.POINTS, 0, geo.total);

      if (visible) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    };
  }, [progressRef]);

  return (
    <div ref={wrapRef} className="moon__canvas" style={{ position: "absolute", inset: 0, color: "var(--fg)" }}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
