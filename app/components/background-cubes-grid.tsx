"use client";

import { useEffect, useRef } from "react";

/**
 * Isometric field of "sugar cubes" drawn on a canvas.
 * - Intro: a ripple rolls out from the centre and lifts the cubes.
 * - Ambient: a slow wave keeps the field breathing.
 * - Pointer: cubes rise and warm to caramel under the cursor.
 * - Click / tap: sends a fresh ripple from that point.
 * Respects prefers-reduced-motion (draws one still frame) and pauses offscreen.
 */

type Ripple = { x: number; y: number; t0: number; strength: number };

const TILE = 58; // diamond width
const HALF_H = TILE / 4; // half of diamond height
const SIDE = TILE / 2.6; // visible side depth
const MAX_LIFT = 26;

// Colours: crema / latte faces warming toward caramel.
const TOP = [252, 248, 241];
const LEFT = [237, 227, 211];
const RIGHT = [223, 209, 187];
const HOT_TOP = [247, 184, 77];
const HOT_LEFT = [226, 150, 46];
const HOT_RIGHT = [200, 128, 32];

const mix = (a: number[], b: number[], k: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(
    a[2] + (b[2] - a[2]) * k,
  )})`;

export function BackgroundCubesGrid({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let lift = new Float32Array(0);
    const pointer = { x: -9999, y: -9999, active: false };
    const ripples: Ripple[] = [];
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / TILE) + 2;
      rows = Math.ceil(height / HALF_H) + 4;
      lift = new Float32Array(cols * rows);
      ripples.length = 0;
      ripples.push({ x: width / 2, y: height / 2, t0: reduce ? -1e6 : performance.now() + 250, strength: 1 });
    };

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(26,39,68,0.06)";

      // Drop finished ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        if ((now - ripples[i].t0) / 1000 > 3.2) ripples.splice(i, 1);
      }

      const sigma = 150;
      for (let r = 0; r < rows; r++) {
        const y = (r - 2) * HALF_H;
        const offset = r % 2 ? TILE / 2 : 0;
        for (let c = 0; c < cols; c++) {
          const x = (c - 1) * TILE + offset;
          const idx = r * cols + c;

          let target = 0;
          if (!reduce) {
            target += (Math.sin(t * 0.7 + x * 0.008 + y * 0.012) * 0.5 + 0.5) * 3.5;
            if (pointer.active) {
              const dx = x - pointer.x;
              const dy = (y - pointer.y) * 1.6;
              target += MAX_LIFT * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
            }
            for (const rp of ripples) {
              const age = (now - rp.t0) / 1000;
              if (age < 0) continue;
              const radius = age * 520;
              const d = Math.hypot(x - rp.x, (y - rp.y) * 1.6);
              const band = d - radius;
              const fade = Math.max(0, 1 - age / 3.2);
              target += 20 * rp.strength * fade * Math.exp(-(band * band) / (2 * 55 * 55));
            }
          }
          lift[idx] += (target - lift[idx]) * (reduce ? 1 : 0.12);
          const l = lift[idx];
          const k = Math.min(1, Math.max(0, (l - 4) / (MAX_LIFT - 4)));
          const warm = k * k * 0.85;

          // Top face
          ctx.beginPath();
          ctx.moveTo(x, y - HALF_H - l);
          ctx.lineTo(x + TILE / 2, y - l);
          ctx.lineTo(x, y + HALF_H - l);
          ctx.lineTo(x - TILE / 2, y - l);
          ctx.closePath();
          ctx.fillStyle = mix(TOP, HOT_TOP, warm);
          ctx.fill();
          ctx.stroke();

          // Left face
          ctx.beginPath();
          ctx.moveTo(x - TILE / 2, y - l);
          ctx.lineTo(x, y + HALF_H - l);
          ctx.lineTo(x, y + HALF_H + SIDE);
          ctx.lineTo(x - TILE / 2, y + SIDE);
          ctx.closePath();
          ctx.fillStyle = mix(LEFT, HOT_LEFT, warm);
          ctx.fill();
          ctx.stroke();

          // Right face
          ctx.beginPath();
          ctx.moveTo(x + TILE / 2, y - l);
          ctx.lineTo(x, y + HALF_H - l);
          ctx.lineTo(x, y + HALF_H + SIDE);
          ctx.lineTo(x + TILE / 2, y + SIDE);
          ctx.closePath();
          ctx.fillStyle = mix(RIGHT, HOT_RIGHT, warm);
          ctx.fill();
          ctx.stroke();
        }
      }
    };

    const loop = (now: number) => {
      draw(now);
      if (visible) raf = requestAnimationFrame(loop);
    };

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, inside: e.clientY >= rect.top && e.clientY <= rect.bottom };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = p.inside;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!p.inside) return;
      ripples.push({ x: p.x, y: p.y, t0: performance.now(), strength: 0.8 });
      if (ripples.length > 6) ripples.shift();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (reduce) {
      draw(performance.now());
      return () => ro.disconnect();
    }

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
