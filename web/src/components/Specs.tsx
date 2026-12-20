import { useRef } from "react";
import { gsap, MQ, useSectionMotion } from "../lib/motion";
import { GRADES, SPEC } from "../content/site";
import Sunlight from "./Sunlight";
import "./Specs.css";

export type GradeId = (typeof GRADES)[number]["id"];
const fmt = (n: number) => n.toLocaleString("en-US");
/** Bodoni's comma reads like a full stop at display sizes, so big numbers get a sans comma. */
const big = (n: number) => fmt(n).split(",").flatMap((part, i) => (i ? [<span className="c" key={i}>,</span>, part] : [part]));
const bigHtml = (n: number) => fmt(n).replace(/,/g, '<span class="c">,</span>');

// Illustrative carton blocks for the container drawing, loaded from the back wall towards the doors
const COLS = 16, ROWS = 4;
const CARTONS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = Math.floor(i / ROWS), r = ROWS - 1 - (i % ROWS);
  return { x: 23 + c * 26, y: 43 + r * 21, key: i };
});

export default function Specs({ grade, onGrade }: { grade: GradeId; onGrade: (g: GradeId) => void }) {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.motion, () => {
      q(".fig").forEach((f) => {
        const st = { trigger: f, start: "top 82%" };
        gsap.from(f.querySelectorAll(".mask > span"), { yPercent: 110, duration: 1.2, ease: "expo.out", scrollTrigger: st, onComplete: () => f.classList.add("is-set") });
        gsap.from(f.querySelector(".fig__rule"), { scaleX: 0, duration: 1.2, ease: "expo.inOut", scrollTrigger: st });
        // numbers count up to their real value as they rise
        const val = f.querySelector<HTMLElement>(".fig__val[data-n]");
        if (val) {
          const n = Number(val.dataset.n), o = { v: 0 };
          gsap.to(o, { v: n, duration: 1.8, ease: "expo.out", scrollTrigger: st, onUpdate: () => { val.innerHTML = bigHtml(Math.round(o.v)); } });
        }
      });
      gsap.from(q(".box-draw .outline"), { strokeDashoffset: 1, duration: 1.8, ease: "power2.inOut", stagger: 0.05, scrollTrigger: { trigger: q(".box-draw")[0], start: "top 85%" } });
    });
    // a sundial: as the page scrolls the sun crosses it and the shadows of the numbers swing round
    mm.add(MQ.motion, () => {
      gsap.fromTo(q(".fig__num, .sunlight__pool"), { "--sun": -1 }, { "--sun": 1, ease: "none", scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 40%", scrub: 0.8 } });
      gsap.from(q(".sunlight"), { opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 55%", end: "top 15%", scrub: true } });
    });
    mm.add(MQ.desktop, () => {
      // the page brightens from obsidian to ivory as the spec sheet arrives
      gsap.fromTo(el, { backgroundColor: "#100c09" }, { backgroundColor: "#f2e8d7", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: true } });
    });
    mm.add(MQ.motion, () => {
      // cartons stack into the container while it scrolls through the view
      gsap.from(q(".cartons rect"), {
        scaleY: 0, opacity: 0, ease: "power2.out", stagger: { each: 0.04 },
        scrollTrigger: { trigger: q(".box-draw")[0], start: "top 80%", end: "bottom 35%", scrub: 0.6 },
      });
    });
  });

  const g = GRADES.find((x) => x.id === grade)!;

  return (
    <section className="specs" ref={ref} aria-labelledby="specs-title">
      <Sunlight />
      <header className="specs__head">
        <p className="tech specs__kicker">Specification</p>
        <h2 className="specs__title" id="specs-title">{SPEC.product}</h2>
        <div className="specs__grades" role="radiogroup" aria-label="Grade">
          {GRADES.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={grade === x.id} className="grade" onClick={() => onGrade(x.id)}>
              {x.label}{x.note && <span> ({x.note.toLowerCase()})</span>}
            </button>
          ))}
        </div>
        <p className="specs__note">Size A and Size B ship in the same carton and container format. Showing: <b>{g.label}{g.note ? `, ${g.note.toLowerCase()}` : ""}</b>.</p>
      </header>

      <div className="specs__figs">
        <div className="fig fig--carton">
          <span className="mask"><span className="fig__num"><span className="fig__val" data-n={SPEC.cartonKg}>{SPEC.cartonKg}</span><small>kg</small></span></span>
          <span className="fig__rule" />
          <span className="fig__label">per carton</span>
        </div>
        <div className="fig fig--cartons">
          <span className="mask"><span className="fig__num"><span className="fig__val" data-n={SPEC.cartonsPerContainer}>{big(SPEC.cartonsPerContainer)}</span></span></span>
          <span className="fig__rule" />
          <span className="fig__label">cartons per {SPEC.container} container</span>
        </div>
        <div className="fig fig--kg">
          <span className="mask"><span className="fig__num"><span className="fig__val" data-n={SPEC.kgPerContainer}>{big(SPEC.kgPerContainer)}</span><small>kg</small></span></span>
          <span className="fig__rule" />
          <span className="fig__label">net weight per container</span>
        </div>
        <div className="fig fig--moq">
          <span className="mask"><span className="fig__num">{SPEC.minimumOrder}</span></span>
          <span className="fig__rule" />
          <span className="fig__label">container minimum order</span>
        </div>

        <figure className="specs__drawing">
          <svg className="box-draw" viewBox="0 0 520 150" role="img" aria-label={`Line drawing of a 40ft reefer container holding ${fmt(SPEC.cartonsPerContainer)} cartons`}>
            <g className="cartons">{CARTONS.map((c) => <rect key={c.key} x={c.x} y={c.y} width={24} height={19} />)}</g>
            <path className="outline" pathLength={1} d="M20 40 H470 V128 H20 Z" />
            <path className="outline" pathLength={1} d="M470 40 L500 26 V114 L470 128" />
            <path className="outline" pathLength={1} d="M20 40 L50 26 H500" />
            <path className="outline" pathLength={1} d="M440 40 V128 M455 40 V128" />
            <path pathLength={1} className="outline ribs" d="M60 46 V122 M100 46 V122 M140 46 V122 M180 46 V122 M220 46 V122 M260 46 V122 M300 46 V122 M340 46 V122 M380 46 V122 M420 46 V122" />
            <line className="outline" pathLength={1} x1="20" y1="142" x2="470" y2="142" />
            <line className="outline" pathLength={1} x1="20" y1="137" x2="20" y2="147" />
            <line className="outline" pathLength={1} x1="470" y1="137" x2="470" y2="147" />
          </svg>
          <figcaption className="tech">40 ft reefer, temperature-controlled · {fmt(SPEC.cartonsPerContainer)} × {SPEC.cartonKg} kg</figcaption>
        </figure>
      </div>
    </section>
  );
}
