import { useRef } from "react";
import { gsap, MQ, useSectionMotion } from "../lib/motion";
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
      // Opening: dark screen, light, photo revealed through a mask, type, annotations, specs
      const tl = gsap.timeline({ delay: 0.2 });
      tl.from(q(".hero__light"), { opacity: 0, duration: 1.6, ease: "power1.inOut" })
        .fromTo(q(".hero__photo"), { clipPath: "inset(48% 30% 48% 30%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut", clearProps: "clipPath" }, 0.4)
        .from(q(".hero__photo img"), { scale: 1.25, duration: 2.4, ease: "expo.out", clearProps: "transform" }, 0.5)
        .from(q(".hero__title .mask > span"), { yPercent: 108, duration: 1.3, stagger: 0.12, ease: "expo.out", clearProps: "transform" }, 1.3)
        .from(q(".anno__line"), { scaleX: 0, duration: 0.9, stagger: 0.15, ease: "expo.inOut" }, 2.1)
        .from(q(".anno__text"), { opacity: 0, x: 8, duration: 0.6, stagger: 0.15 }, 2.4)
        .from(q(".hero__specs > *"), { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 }, 2.5);
    });

    // Scroll: camera pushes into the pods while the headline parts and the scene fades to black
    mm.add(MQ.desktop, () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=90%", pin: q(".hero__stage")[0], scrub: 0.8, anticipatePin: 1 },
      });
      tl.to(q(".hero__photo"), { scale: 1.16, yPercent: -3, ease: "none" }, 0)
        .to(q(".hero__l1"), { xPercent: -14, ease: "none" }, 0)
        .to(q(".hero__l2"), { xPercent: 10, ease: "none" }, 0)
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
