import { useRef } from "react";
import { gsap, introDone, MQ, splitChars, useSectionMotion } from "../lib/motion";
import { SPEC } from "../content/site";
import { castLetters, holdLamp, lamp, trackLamp } from "../lib/lamp";
import LitPhoto from "./LitPhoto";
import Dust from "./Dust";
import photo from "../assets/photos/hero-studio.webp";
import front from "../assets/photos/hero-studio-fg.webp";
import relief from "../assets/relief/hero-studio.webp";
import MotionSwitch from "./MotionSwitch";
import "./Hero.css";

const LOOK = { ambient: 0.27, strength: 2.1, reach: 0.75, height: 0.2, wetFrom: 0.45 };
const PLATE = { ...LOOK, feather: true };
const CUTOUT = { ...LOOK, cutout: true };
const fmt = (n: number) => n.toLocaleString("en-US");

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);

    mm.add(MQ.motion, () => {
      // Opening, after the curtain parts: the lamp is carried in from the left and finds the pods, then
      // photo through a widening slit, letters, annotations, specs
      const chars = splitChars(q(".hero__title .mask > span")) as HTMLElement[];
      const unlight = [trackLamp(q(".hero__light")[0] as HTMLElement), castLetters(chars)];
      const at = { x: -0.12, y: 0.3 };
      holdLamp(at); lamp.power = 0;
      const tl = gsap.timeline({ paused: true });
      tl.to(lamp, { power: 1, duration: 1.5, ease: "power2.inOut" }, 0.15)
        .to(at, { x: 0.62, duration: 3.2, ease: "power2.inOut" }, 0.15)
        .to(at, { y: 0.4, duration: 3.2, ease: "sine.inOut" }, 0.15)
        .add(() => holdLamp(null))
        .fromTo(q(".hero__photo--back"), { clipPath: "inset(49% 22% 49% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "expo.inOut", clearProps: "clipPath" }, 0.1)
        .from(q(".hero__photo--back .lit"), { scale: 1.35, duration: 2.6, ease: "expo.out", clearProps: "transform" }, 0.2)
        .from(q(".hero__photo--front"), { opacity: 0, duration: 0.8, ease: "power2.inOut", clearProps: "opacity" }, 1.3)
        .from(chars, { yPercent: 118, rotateX: -80, transformOrigin: "50% 100% -0.3em", duration: 1.2, ease: "expo.out", stagger: { each: 0.02 } }, 0.55)
        .from(q(".anno__line"), { scaleX: 0, duration: 0.9, stagger: 0.15, ease: "expo.inOut" }, 1.6)
        .from(q(".anno__text"), { opacity: 0, x: 8, duration: 0.6, stagger: 0.15 }, 1.9)
        .from(q(".hero__specs > *"), { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" }, 1.7)
        // once the letters stand, free their shadows from the line masks
        .add(() => el.classList.add("is-set"), 2.3)
        .from(q(".hero__specs"), { borderTopColor: "rgba(179,138,82,0)", duration: 1 }, 1.7);
      let alive = true;
      introDone.then(() => { if (alive) tl.play(); });
      return () => { alive = false; unlight.forEach((f) => f()); holdLamp(null); lamp.power = 1; el.classList.remove("is-set"); };
    });

    // Calm: nothing travels, but the lamp still answers the pointer
    mm.add(MQ.calm, () => {
      const chars = splitChars(q(".hero__title .mask > span")) as HTMLElement[];
      const offs = [trackLamp(q(".hero__light")[0] as HTMLElement), castLetters(chars)];
      el.classList.add("is-set");
      return () => { offs.forEach((f) => f()); el.classList.remove("is-set"); };
    });

    // Scroll: camera pushes into the pods while the headline parts and the scene fades to black
    mm.add(MQ.desktop, () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=100%", pin: q(".hero__stage")[0], scrub: 0.8, anticipatePin: 1 },
      });
      // depth: the cut-out pods travel faster than the plate behind them, the two lines drift apart
      tl.to(q(".hero__photo--back"), { scale: 1.12, yPercent: -2, ease: "none" }, 0)
        .to(q(".hero__photo--front"), { scale: 1.3, yPercent: -9, ease: "none" }, 0)
        .to(q(".hero__l1"), { xPercent: -12, ease: "none" }, 0)
        .to(q(".hero__l2"), { xPercent: 10, ease: "none" }, 0)
        .to(q(".hero__title"), { yPercent: -6, ease: "none" }, 0)
        .to(q(".anno, .hero__specs"), { opacity: 0, ease: "none", duration: 0.35 }, 0.05)
        .to(q(".hero__veil"), { opacity: 0.7, ease: "none", duration: 0.65 }, 0.35);
    });
  });

  return (
    <section className="hero" id="top" ref={ref} aria-labelledby="hero-title">
      <div className="hero__stage">
        {/* Same photo twice: the back plate sits behind the headline, the cut-out pods sit in front of it */}
        <div className="hero__photo hero__photo--back">
          <LitPhoto hero src={photo} relief={relief} look={PLATE} alt="Whole Thai sweet tamarind pods with one pod opened to show the brown pulp, on a dark table with tamarind leaves" fetchPriority="high" />
        </div>

        {/* the lamp's glow on the wall, behind the headline */}
        <div className="hero__light" aria-hidden="true" />

        <h1 className="hero__title display" id="hero-title">
          <span className="hero__l1"><span className="mask"><span>Thai sweetness,</span></span></span>
          <span className="hero__l2"><span className="mask"><span>rooted in Thailand.</span></span></span>
        </h1>

        <div className="hero__photo hero__photo--front" aria-hidden="true"><LitPhoto hero src={front} relief={relief} look={CUTOUT} alt="" /></div>
        <Dust />
        <div className="hero__veil" aria-hidden="true" />

        <div className="anno anno--a" aria-hidden="true"><span className="anno__text tech">Product of Thailand</span><span className="anno__line" /></div>
        <div className="anno anno--b" aria-hidden="true"><span className="anno__line" /><span className="anno__text tech">40 ft reefer · {fmt(SPEC.kgPerContainer)} kg / container</span></div>

        <MotionSwitch offer />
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
