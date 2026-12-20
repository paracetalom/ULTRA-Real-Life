import { useLayoutEffect, useRef, useState } from "react";
import { gsap, markIntroDone } from "../lib/motion";
import { SITE } from "../content/site";
import "./Preloader.css";

const SEEN = "khunteeIntroSeen";

/** Opening curtain: the brand letters rise, a counter runs while fonts and the hero photo load,
 *  then the screen parts in two and the hero plays. Shorter on repeat visits in the same session,
 *  skipped for reduced motion and for links straight to a section. */
export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const [skip] = useState(() =>
    matchMedia("(prefers-reduced-motion: reduce)").matches || !!location.hash);
  const [gone, setGone] = useState(skip);
  const [quick] = useState(() => { try { return sessionStorage.getItem(SEEN) === "1"; } catch { return false; } });

  useLayoutEffect(() => {
    if (skip) { markIntroDone(); return; }
    const el = ref.current!;
    const q = gsap.utils.selector(el);
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* private mode */ }
    let alive = true;
    const k = quick ? 0.45 : 1;

    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.classList.add("is-loading");

    const hero = document.querySelector<HTMLImageElement>(".hero__photo--back img");
    const ready = Promise.all([
      document.fonts?.ready,
      hero && !hero.complete ? hero.decode().catch(() => {}) : null,
    ]);

    const count = { v: 0 };
    const num = q(".pre__num")[0] as HTMLElement;
    const draw = () => { num.textContent = String(Math.round(count.v)).padStart(3, "0"); };

    const ctx = gsap.context(() => {
      const open = gsap.timeline({ paused: true, onComplete: () => setGone(true) });
      open.to(q(".pre__brand .ch, .pre__meta > *"), { yPercent: -110, duration: 0.7 * k + 0.2, ease: "expo.in", stagger: 0.02 })
        .to(q(".pre__line"), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.5, ease: "expo.in" }, 0.15)
        // light leaks through the seam just before the curtain parts
        .fromTo(q(".pre__seam"), { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.7, ease: "expo.inOut" }, 0.3)
        .to(q(".pre__seam"), { scaleY: 9, opacity: 0, duration: 0.9, ease: "power2.out" }, 1)
        .add(() => { markIntroDone(); document.documentElement.classList.remove("is-loading"); }, "-=0.15")
        .to(q(".pre__top"), { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "-=0.2")
        .to(q(".pre__bot"), { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, "<");

      gsap.timeline()
        .from(q(".pre__brand .ch"), { yPercent: 110, duration: 1 * k, ease: "expo.out", stagger: 0.05 * k })
        .from(q(".pre__meta > *"), { yPercent: 110, duration: 0.7 * k, ease: "expo.out", stagger: 0.08 }, 0.25 * k)
        .to(count, { v: 86, duration: 1.3 * k, ease: "power2.inOut", onUpdate: draw }, 0.2 * k)
        .fromTo(q(".pre__line"), { scaleX: 0 }, { scaleX: 0.86, duration: 1.3 * k, ease: "power2.inOut" }, "<")
        .add(() => {
          ready.then(() => { if (alive) gsap.timeline({ onComplete: () => { open.play(); } })
            .to(count, { v: 100, duration: 0.45 * k, ease: "power2.out", onUpdate: draw })
            .to(q(".pre__line"), { scaleX: 1, duration: 0.45 * k, ease: "power2.out" }, 0); });
        });
    }, el);

    return () => { alive = false; ctx.revert(); document.documentElement.classList.remove("is-loading"); };
  }, [skip, quick]);

  if (gone) return null;
  return (
    <div className="pre" ref={ref} aria-hidden="true">
      <div className="pre__top" />
      <div className="pre__bot" />
      <div className="pre__seam" />
      <div className="pre__inner">
        <p className="pre__brand display">{[...SITE.brand].map((c, i) => <span className="ch-mask" key={i}><span className="ch">{c}</span></span>)}</p>
        <span className="pre__line" />
        <div className="pre__meta tech"><span>{SITE.tagline}, product of Thailand</span><span className="pre__num">000</span></div>
      </div>
    </div>
  );
}
