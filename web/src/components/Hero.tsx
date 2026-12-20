import { useRef } from "react";
import { gsap, introDone, MQ, splitChars, useSectionMotion } from "../lib/motion";
import { SPEC } from "../content/site";
import photo from "../assets/photos/hero-studio.webp";
import front from "../assets/photos/hero-studio-fg.webp";
import "./Hero.css";

const fmt = (n: number) => n.toLocaleString("en-US");

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);

    // Subtle light that follows the cursor (fine pointers only)
    mm.add("(pointer: fine) and " + MQ.motion, () => {
      const stage = q(".hero__stage")[0] as HTMLElement;
      const x = gsap.quickTo(stage, "--mx", { duration: 1.2, ease: "power2.out" });
      const y = gsap.quickTo(stage, "--my", { duration: 1.2, ease: "power2.out" });
      const move = (e: PointerEvent) => { x((e.clientX / innerWidth) * 100); y((e.clientY / innerHeight) * 100); };
      stage.addEventListener("pointermove", move);
      return () => stage.removeEventListener("pointermove", move);
    });

    mm.add(MQ.motion, () => {
      // Opening, after the curtain parts: light, photo through a widening slit, letters, annotations, specs
      const chars = splitChars(q(".hero__title .mask > span"));
      const tl = gsap.timeline({ paused: true });
      tl.from(q(".hero__light"), { opacity: 0, duration: 1.6, ease: "power1.inOut" })
        .fromTo(q(".hero__photo--back"), { clipPath: "inset(49% 22% 49% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "expo.inOut", clearProps: "clipPath" }, 0.1)
        .from(q(".hero__photo--back img"), { scale: 1.35, duration: 2.6, ease: "expo.out", clearProps: "transform" }, 0.2)
        .from(q(".hero__photo--front"), { yPercent: 14, opacity: 0, duration: 1.8, ease: "expo.out", clearProps: "transform,opacity" }, 0.9)
        .from(chars, { yPercent: 118, rotateX: -80, transformOrigin: "50% 100% -0.3em", duration: 1.2, ease: "expo.out", stagger: { each: 0.02 } }, 0.55)
        .from(q(".anno__line"), { scaleX: 0, duration: 0.9, stagger: 0.15, ease: "expo.inOut" }, 1.6)
        .from(q(".anno__text"), { opacity: 0, x: 8, duration: 0.6, stagger: 0.15 }, 1.9)
        .from(q(".hero__specs > *"), { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" }, 1.7)
        .from(q(".hero__specs"), { borderTopColor: "rgba(179,138,82,0)", duration: 1 }, 1.7);
      let alive = true;
      introDone.then(() => { if (alive) tl.play(); });
      return () => { alive = false; };
    });

    // Scroll: camera pushes into the pods while the headline parts and the scene fades to black
    mm.add(MQ.desktop, () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=110%", pin: q(".hero__stage")[0], scrub: 0.8, anticipatePin: 1 },
      });
      // depth: the cut-out pods travel faster than the plate behind them, the two lines drift apart
      tl.to(q(".hero__photo--back"), { scale: 1.12, yPercent: -2, ease: "none" }, 0)
        .to(q(".hero__photo--front"), { scale: 1.3, yPercent: -9, ease: "none" }, 0)
        .to(q(".hero__l1"), { xPercent: -12, ease: "none" }, 0)
        .to(q(".hero__l2"), { xPercent: 10, ease: "none" }, 0)
        .to(q(".hero__title"), { yPercent: -6, ease: "none" }, 0)
        .to(q(".anno, .hero__specs"), { opacity: 0, ease: "none", duration: 0.35 }, 0.05)
        .to(q(".hero__veil"), { opacity: 1, ease: "none", duration: 0.3 }, 0.7);
    });
  });

  return (
    <section className="hero" id="top" ref={ref} aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__light" aria-hidden="true" />

        {/* Same photo twice: the back plate sits behind the headline, the cut-out pods sit in front of it */}
        <div className="hero__photo hero__photo--back">
          <img src={photo} alt="Whole Thai sweet tamarind pods with one pod opened to show the brown pulp, on a dark table with tamarind leaves" fetchPriority="high" />
        </div>

        <h1 className="hero__title display" id="hero-title">
          <span className="hero__l1"><span className="mask"><span>Thai sweetness,</span></span></span>
          <span className="hero__l2"><span className="mask"><span>rooted in Thailand.</span></span></span>
        </h1>

        <div className="hero__photo hero__photo--front" aria-hidden="true"><img src={front} alt="" /></div>
        <div className="hero__veil" aria-hidden="true" />

        <div className="anno anno--a" aria-hidden="true"><span className="anno__text tech">Product of Thailand</span><span className="anno__line" /></div>
        <div className="anno anno--b" aria-hidden="true"><span className="anno__line" /><span className="anno__text tech">40 ft reefer · {fmt(SPEC.kgPerContainer)} kg / container</span></div>

        <dl className="hero__specs">
          <div><dt>Grade</dt><dd>Size B <span>small pods</span></dd></div>
          <div><dt>Carton</dt><dd>{SPEC.cartonKg} kg</dd></div>
          <div><dt>Per {SPEC.container}</dt><dd>{fmt(SPEC.cartonsPerContainer)} cartons <span>{fmt(SPEC.kgPerContainer)} kg</span></dd></div>
          <div><dt>Minimum order</dt><dd>{SPEC.minimumOrder} container</dd></div>
        </dl>
      </div>
    </section>
  );
}
