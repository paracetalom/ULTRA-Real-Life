import { useEffect, useRef } from "react";
import { lamp, onLamp } from "../lib/lamp";
import { calm } from "../lib/motion";

/** Dust hanging in the hero: each speck is only visible while it floats through the lamp's light. */
export default function Dust({ count = 70 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (calm) return;
    const cv = ref.current!, c = cv.getContext("2d")!;
    let w = 0, h = 0, near = true;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const specks = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), z: 0.3 + Math.random() ** 2, a: Math.random() * 6.28, s: 0.2 + Math.random() * 0.5,
    }));
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; }); io.observe(cv);
    let t = 0;
    const off = onLamp(() => {
      if (!near) return;
      t += 1 / 60;
      const box = cv.getBoundingClientRect(), lx = lamp.x - box.x, ly = lamp.y - box.y, R = Math.max(w, 700) * 0.3;
      c.clearRect(0, 0, w, h);
      for (const p of specks) {
        p.y -= 0.00016 * p.s; p.x += Math.sin(t * p.s + p.a) * 0.00012;
        if (p.y < -0.02) p.y = 1.02;
        const x = p.x * w, y = p.y * h, near = 1 - Math.hypot(x - lx, y - ly) / R;
        if (near <= 0) continue;
        c.globalAlpha = near * 0.8 * lamp.power * (0.6 + 0.4 * Math.sin(t * 1.3 * p.s + p.a * 3));
        c.fillStyle = "#ffdca6";
        c.beginPath(); c.arc(x, y, p.z * 1.7, 0, 6.28); c.fill();
      }
    });
    return () => { off(); ro.disconnect(); io.disconnect(); };
  }, [count]);
  return <canvas className="dust" ref={ref} aria-hidden="true" />;
}
