'use client';

import { useEffect, useRef } from 'react';

interface ParticleRaysProps {
  /** Particle blue in "r, g, b" form (AGORA: 84, 135, 255). */
  blueColor?: string;
  /** Champagne gold accent in "r, g, b" form (AGORA: 201, 155, 66). */
  goldColor?: string;
  /** Normalized origin of the ray cone (0..1 of canvas size). */
  originX?: number;
  originY?: number;
  density?: number;
  className?: string;
}

const VERT = `
attribute vec4 aSeed;   // x: base angle (0..1), y: speed (0..1), z: life offset (0..1), w: gold mix (0/1-ish)
attribute vec2 aShape;  // x: size factor, y: spread factor
uniform float uTime;
uniform vec2 uOrigin;
uniform vec2 uMouse;
uniform float uAspect;
uniform float uDpr;
varying float vAlpha;
varying float vGold;

void main() {
  float life = fract(aSeed.z + uTime * (0.03 + aSeed.y * 0.05));
  float angle = aSeed.x * 6.2831853 + life * 0.6;
  float spread = mix(0.05, aShape.y * 1.35, pow(life, 0.65));
  float side = cos(angle);
  float up = -sin(angle) * 0.92 - life * 0.12;

  vec2 pos = uOrigin + vec2(side * spread, up * spread * 0.78);
  pos += uMouse * vec2(0.032, 0.024) * (aShape.x * 0.5);

  vAlpha = smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.62, 1.0, life));
  vGold = aSeed.w;

  gl_Position = vec4((pos * vec2(1.0, uAspect) - 0.5) * vec2(2.0, -2.0), 0.0, 1.0);
  gl_PointSize = aShape.x * uDpr * mix(1.4, 4.6, life);
}
`;

const FRAG = `
precision mediump float;
uniform vec3 uBlue;
uniform vec3 uGold;
varying float vAlpha;
varying float vGold;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float glow = smoothstep(0.5, 0.0, d);
  glow = pow(glow, 1.7);
  vec3 color = mix(uBlue, uGold, vGold);
  gl_FragColor = vec4(color * glow * vAlpha * 0.85, glow * vAlpha);
}
`;

function parseRgb(value: string | undefined, fallback: [number, number, number]): [number, number, number] {
  const parts = (value || '').split(',').map((n) => parseFloat(n.trim()));
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return parts.map((n) => Math.min(255, Math.max(0, n)) / 255) as [number, number, number];
  }
  return fallback;
}

/**
 * Particle Rays v2 — native WebGL adaptation of React Bits "Particle Rays"
 * (https://reactbits.dev/backgrounds/particle-rays?color=5487ff).
 *
 * Thousands of additive glowing particles stream in a volumetric cone with a
 * champagne-gold minority, gentle mouse parallax and continuous life-cycling.
 * Zero dependencies (raw WebGL), pauses off-screen / on hidden tabs, renders a
 * single static frame under prefers-reduced-motion and silently falls back to
 * the CSS hero glow when WebGL is unavailable.
 */
export function ParticleRays({
  blueColor = '84, 135, 255',
  goldColor = '201, 155, 66',
  originX = 0.72,
  originY = 0.26,
  density = 1,
  className = '',
}: ParticleRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef({ blue: parseRgb(blueColor, [84 / 255, 135 / 255, 1]), gold: parseRgb(goldColor, [201 / 255, 155 / 255, 66 / 255]) });
  colorRef.current = { blue: parseRgb(blueColor, [84 / 255, 135 / 255, 1]), gold: parseRgb(goldColor, [201 / 255, 155 / 255, 66 / 255]) };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    if (!gl) return; // graceful CSS-only fallback

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let rafId = 0;
    let running = false;
    let lostContext = false;

    // ── Program ──────────────────────────────────────────────────────────
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uOrigin = gl.getUniformLocation(prog, 'uOrigin');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uAspect = gl.getUniformLocation(prog, 'uAspect');
    const uDpr = gl.getUniformLocation(prog, 'uDpr');
    const uBlue = gl.getUniformLocation(prog, 'uBlue');
    const uGold = gl.getUniformLocation(prog, 'uGold');

    // ── Geometry ─────────────────────────────────────────────────────────
    const buildBuffers = (count: number) => {
      const seeds = new Float32Array(count * 4);
      const shapes = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        const o = i * 4;
        seeds[o] = Math.random();
        seeds[o + 1] = Math.random();
        seeds[o + 2] = Math.random();
        seeds[o + 3] = Math.random() < 0.22 ? 1 : Math.random() * 0.15;
        const s = i * 2;
        shapes[s] = 0.6 + Math.random() * 1.7;
        shapes[s + 1] = 0.35 + Math.random() * 0.85;
      }
      const seedBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
      const shapeBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, shapes, gl.STATIC_DRAW);
      return { seedBuf, shapeBuf, count };
    };

    let buffers = buildBuffers(0);

    const aSeed = gl.getAttribLocation(prog, 'aSeed');
    const aShape = gl.getAttribLocation(prog, 'aShape');

    const bindGeometry = (bufs: ReturnType<typeof buildBuffers>) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.seedBuf);
      gl.enableVertexAttribArray(aSeed);
      gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.shapeBuf);
      gl.enableVertexAttribArray(aShape);
      gl.vertexAttribPointer(aShape, 2, gl.FLOAT, false, 0, 0);
    };

    // ── Sizing ───────────────────────────────────────────────────────────
    let dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const target = Math.min(2400, Math.max(700, Math.floor((rect.width * rect.height) / 620 * density)));
      if (Math.abs(target - buffers.count) > 120) buffers = buildBuffers(target);
      bindGeometry(buffers);
      gl.uniform1f(uAspect, rect.height / Math.max(1, rect.width));
      gl.uniform1f(uDpr, dpr);
      gl.uniform2f(uOrigin, originX, originY);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // ── Interaction ──────────────────────────────────────────────────────
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // ── Loop ─────────────────────────────────────────────────────────────
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    const start = performance.now();
    const frame = (now: number) => {
      if (!visible || lostContext) return;
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;

      const t = prefersReduced ? 12 : (now - start) / 1000;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform3fv(uBlue, colorRef.current.blue);
      gl.uniform3fv(uGold, colorRef.current.gold);
      gl.drawArrays(gl.POINTS, 0, buffers.count);

      if (!prefersReduced) rafId = requestAnimationFrame(frame);
    };

    const play = () => {
      if (running || prefersReduced) return;
      running = true;
      rafId = requestAnimationFrame(frame);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) play();
        else pause();
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) pause();
      else if (visible) play();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onLost = (e: Event) => {
      e.preventDefault();
      lostContext = true;
      pause();
    };
    canvas.addEventListener('webglcontextlost', onLost);

    play();
    if (prefersReduced) frame(performance.now()); // one static, luminous frame

    return () => {
      pause();
      observer.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originX, originY, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
