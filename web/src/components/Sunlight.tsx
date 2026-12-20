import { useRef } from "react";
import { gsap, MQ, useSectionMotion } from "../lib/motion";
import "./Sunlight.css";

/** A tamarind twig: leaves alternate along the stem, each with pairs of small oblong leaflets. Blurred like a shadow. */
function twig(blur: number, tint: string) {
  const out: string[] = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), sx = 70 + k * 800, sy = 575 - k * 250 - Math.sin(k * 3.1) * 45;
    const side = i % 2 ? 1 : -1, ang = -20 + side * (66 - k * 40), len = 400 - k * 150, pairs = 15;
    const leaflets = Array.from({ length: pairs }, (_, j) => {
      const t = (j + 1.5) / (pairs + 0.5), x = t * len, y = side * t * t * 40, s = len * 0.062 * (0.75 + Math.sin(t * 2.7) * 0.35);
      return [-1, 1].map((d) => `<ellipse cx="${(s * 1.1).toFixed(1)}" rx="${s.toFixed(1)}" ry="${(s * 0.36).toFixed(1)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d * 68 + side * t * 14).toFixed(1)})"/>`).join("");
    }).join("");
    out.push(`<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M0 0Q${len / 2} 0 ${len} ${side * 40}" fill="none" stroke="${tint}" stroke-width="3"/>${leaflets}</g>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900"><filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${blur}"/></filter><g filter="url(#b)" fill="${tint}"><path d="M30 590Q420 520 900 305" fill="none" stroke="${tint}" stroke-width="7"/>${out.join("")}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
const NEAR = twig(3.2, "#d8c4a8"), FAR = twig(7, "#dccab2");

export default function Sunlight({ corner = false }: { corner?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useSectionMotion(ref, (mm, el) => {
    mm.add(MQ.motion, () => {
      const q = gsap.utils.selector(el);
      // a light breeze, running only while the leaves are on screen
      const sway = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", duration: 5.5 } })
        .fromTo(q(".sunlight__leaf--far"), { rotate: -2.2, transformOrigin: "100% 0%" }, { rotate: 2.4 }, 0)
        .fromTo(q(".sunlight__leaf--near"), { rotate: 3, skewX: -1.5, transformOrigin: "0% 80%" }, { rotate: -2, skewX: 1.5, duration: 4.4 }, 0);
      const io = new IntersectionObserver(([e]) => { sway.paused(!e.isIntersecting); });
      io.observe(el);
      return () => io.disconnect();
    });
  });
  return (
    <div className={`sunlight${corner ? " sunlight--corner" : ""}`} ref={ref} aria-hidden="true">
      <div className="sunlight__pool" />
      <img className="sunlight__leaf sunlight__leaf--far" src={FAR} alt="" />
      <img className="sunlight__leaf sunlight__leaf--near" src={NEAR} alt="" />
    </div>
  );
}
