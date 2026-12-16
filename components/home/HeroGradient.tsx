"use client";

import { useEffect, useRef } from "react";

/**
 * Лёгкий анимированный градиент для hero: несколько мягких пятен (красный,
 * золото, тушь) на маленьком canvas 2D, увеличенном и размытом через CSS.
 * Запускается после загрузки страницы в idle-время, останавливается вне экрана
 * и на скрытой вкладке; при prefers-reduced-motion рисуется один статичный кадр.
 */
export function HeroGradient() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const W = 96;
    const H = 54;
    canvas.width = W;
    canvas.height = H;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dark = () => document.documentElement.getAttribute("data-theme") === "dark";

    const blobs = [
      { c: [200, 16, 46], r: 0.42, x: 0.22, y: 0.4, sx: 0.00011, sy: 0.00007, p: 0 },
      { c: [201, 168, 106], r: 0.5, x: 0.75, y: 0.3, sx: 0.00008, sy: 0.00012, p: 2 },
      { c: [201, 168, 106], r: 0.3, x: 0.5, y: 0.85, sx: 0.00013, sy: 0.00009, p: 4 },
      { c: [23, 23, 23], r: 0.45, x: 0.9, y: 0.9, sx: 0.00006, sy: 0.0001, p: 1 },
    ];

    let raf = 0;
    let running = false;
    let visible = true;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const d = dark();
      for (const b of blobs) {
        const x = (b.x + Math.sin(t * b.sx + b.p) * 0.12) * W;
        const y = (b.y + Math.cos(t * b.sy + b.p) * 0.14) * H;
        const r = b.r * W;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const [cr, cg, cb] = d && b.c[0] === 23 ? [60, 60, 60] : b.c;
        const a = d ? 0.38 : 0.3;
        g.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onVis = () => (document.hidden ? stop() : start());

    const init = () => {
      draw(performance.now());
      canvas.setAttribute("data-ready", "true");
      io.observe(canvas);
      document.addEventListener("visibilitychange", onVis);
      start();
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const idle = w.requestIdleCallback ? w.requestIdleCallback(init, { timeout: 1500 }) : window.setTimeout(init, 300);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (typeof idle === "number") window.clearTimeout(idle);
    };
  }, []);

  return (
    <div aria-hidden="true" className="hero-gradient pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={ref} className="hero-canvas absolute inset-0 h-full w-full" />
    </div>
  );
}
