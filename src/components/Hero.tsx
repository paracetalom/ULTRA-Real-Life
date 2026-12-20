import { useRef } from "react";
import { gsap, MQ, useSectionMotion } from "../lib/motion";
import { SPEC } from "../content/site";
import pods from "../assets/photos/hero-pods.webp";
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
      // Opening sequence: dark screen, light, mask reveal, type, annotations, specs
      const tl = gsap.timeline({ delay: 0.2 });
      tl.from(q(".hero__light"), { opacity: 0, duration: 1.6, ease: "power1.inOut" })
        .from(q(".hero__back"), { opacity: 0, duration: 2 }, 0.3)
        .fromTo(q(".hero__frame"), { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0.6)
        .from(q(".hero__window img"), { scale: 1.35, duration: 2.2, ease: "expo.out" }, 0.8)
        .from(q(".hero__title .mask > span"), { yPercent: 108, duration: 1.3, stagger: 0.12, ease: "expo.out" }, 1.4)
        .from(q(".anno__line"), { scaleX: 0, duration: 0.9, stagger: 0.15, ease: "expo.inOut" }, 2.1)
        .from(q(".anno__text"), { opacity: 0, x: 8, duration: 0.6, stagger: 0.15 }, 2.4)
        .from(q(".hero__specs > *"), { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 }, 2.5);
    });

    // Scroll: the product window opens to full frame while the headline parts
    mm.add(MQ.desktop, () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=90%", pin: q(".hero__stage")[0], scrub: 0.8, anticipatePin: 1 },
      });
      tl.to(q(".hero__window"), { "--t": "0%", "--r": "0%", "--b": "0%", "--l": "0%", ease: "none" }, 0)
        .to(q(".hero__window img"), { scale: 1.08, ease: "none" }, 0)
        .to(q(".hero__l1"), { xPercent: -18, ease: "none" }, 0)
        .to(q(".hero__l2"), { xPercent: 14, ease: "none" }, 0)
        .to(q(".hero__title, .anno, .hero__specs"), { opacity: 0, ease: "none", duration: 0.5 }, 0.15)
        .to(q(".hero__veil"), { opacity: 1, ease: "none", duration: 0.25 }, 0.75);
    });
  });

  return (
    <section className="hero" id="top" ref={ref} aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__back" aria-hidden="true"><img src={pods} alt="" /></div>
        <div className="hero__light" aria-hidden="true" />

        <h1 className="hero__title display" id="hero-title">
          <span className="hero__l1">
            <span className="mask"><span>Thai</span></span>{" "}
            <span className="mask"><span>sweetness,</span></span>
          </span>
          <span className="hero__l2">
            <span className="mask"><span className="it">rooted in</span></span>{" "}
            <span className="mask"><span className="it">Thailand.</span></span>
          </span>
        </h1>

        <figure className="hero__window">
          <div className="hero__frame"><img src={pods} alt="Long whole Khuntee sweet tamarind pods with curved, segmented shells" fetchPriority="high" /></div>
        </figure>
        <div className="hero__veil" aria-hidden="true" />

        <div className="anno anno--a" aria-hidden="true"><span className="anno__line" /><span className="anno__text tech">Whole pods, natural curve</span></div>
        <div className="anno anno--b" aria-hidden="true"><span className="anno__line" /><span className="anno__text tech">Product of Thailand</span></div>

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
