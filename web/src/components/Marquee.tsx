import { useRef } from "react";
import { gsap, ScrollTrigger, useSectionMotion } from "../lib/motion";
import "./Marquee.css";

/** A slow band of words that speeds up, reverses and leans with the direction and speed of scrolling. */
export default function Marquee({ items, tone = "dark" }: { items: string[]; tone?: "dark" | "earth" }) {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const track = el.querySelector(".marquee__track") as HTMLElement;
      const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
      const skew = gsap.quickTo(track, "skewX", { duration: 0.6, ease: "power3.out" });
      let dir = 1;
      const st = ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (self.direction !== dir) dir = self.direction;
          gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 260, 6)), duration: 0.25, overwrite: true });
          skew(gsap.utils.clamp(-9, 9, v / -260));
        },
        onLeave: () => gsap.to(loop, { timeScale: dir, duration: 0.6 }),
      });
      const settle = () => { gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out", overwrite: true }); skew(0); };
      ScrollTrigger.addEventListener("scrollEnd", settle);
      return () => { st.kill(); ScrollTrigger.removeEventListener("scrollEnd", settle); };
    });
  });

  const row = items.flatMap((t, i) => [
    <span className="marquee__item" key={`t${i}`}>{t}</span>,
    <svg className="marquee__pod" key={`p${i}`} viewBox="0 0 64 24" aria-hidden="true">
      <path d="M3 15c6-8 15-11 22-9 5 1 7 5 12 5 7 0 12-6 18-5 4 1 6 3 6 5-2 4-8 6-14 6-6 0-9-3-13-3-6 0-10 4-17 4-6 0-11-1-14-3z" />
    </svg>,
  ]);

  return (
    <section className={`marquee marquee--${tone}`} ref={ref} aria-label={items.join(", ")}>
      <div className="marquee__track" aria-hidden="true">
        <div className="marquee__row">{row}</div>
        <div className="marquee__row">{row}</div>
      </div>
    </section>
  );
}
