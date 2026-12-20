import { useRef } from "react";
import { gsap, MQ, ScrollTrigger, riseChars, splitChars, useSectionMotion } from "../lib/motion";
import long from "../assets/photos/pods-long.webp";
import pulp from "../assets/photos/pod-opened.webp";
import small from "../assets/photos/pods-b-carton.webp";
import cartons from "../assets/photos/cartons-open.webp";
import "./ProductStory.css";

const FRAMES = [
  { src: long, shape: "tall", label: "The pod", text: "Curved, segmented pods in a thin, brittle shell.", alt: "Long whole sweet tamarind pods laid in rows in a carton" },
  { src: pulp, shape: "square", label: "Opened", text: "Inside: soft, sticky pulp with a natural sweetness.", alt: "An opened sweet tamarind pod showing the brown pulp inside the shell" },
  { src: small, shape: "portrait", label: "Size B", text: "Small pods, packed loose by weight.", alt: "A carton filled with small Size B sweet tamarind pods, split by a cardboard divider" },
  { src: cartons, shape: "wide", label: "Packed", text: "Into 13 kg cartons, ready for the reefer container.", alt: "Rows of open cartons filled with sweet tamarind pods in a packing house" },
];

export default function ProductStory() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.desktop, () => {
      const track = q(".story__track")[0] as HTMLElement;
      const dist = () => track.scrollWidth - window.innerWidth;
      // images lean with the speed of the scroll and settle upright when it stops
      const lean = gsap.quickTo(q(".frame__img"), "skewX", { duration: 0.5, ease: "power3.out" });
      const settle = () => lean(0);
      ScrollTrigger.addEventListener("scrollEnd", settle);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.9, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => lean(gsap.utils.clamp(-7, 7, self.getVelocity() / -320)) },
      });
      tl.to(track, { x: () => -dist(), ease: "none", duration: 1 }, 0);
      q(".frame").forEach((f, i) => {
        const img = f.querySelector("img");
        tl.fromTo(img, { scale: 1.3 }, { scale: 1, ease: "none", duration: 0.4 }, i * 0.2);
      });
      tl.to(q(".story__progress span"), { scaleX: 1, ease: "none", duration: 1 }, 0);
      // the headline slides out a little faster than the track, captions drift against it
      tl.to(q(".story__intro"), { xPercent: -30, opacity: 0.25, ease: "none", duration: 0.3 }, 0);
      q(".frame figcaption").forEach((c) => {
        gsap.fromTo(c, { x: 120 }, { x: -40, ease: "none", scrollTrigger: { trigger: c.parentElement, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
      });
      riseChars(splitChars(q(".story__intro .mask > span")), { scrollTrigger: { trigger: el, start: "top 65%" } });
      return () => ScrollTrigger.removeEventListener("scrollEnd", settle);
    });
    mm.add(MQ.mobile, () => {
      q(".frame").forEach((f) => {
        gsap.fromTo(f.querySelector(".frame__img"), { clipPath: "inset(18% 0% 18% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: f, start: "top 95%", end: "top 40%", scrub: true } });
      });
    });
  });

  return (
    <section className="story" id="product" ref={ref} aria-labelledby="story-title">
      <div className="story__track" data-cursor="Scroll">
        <header className="story__intro">
          <p className="tech story__kicker">Khuntee sweet tamarind</p>
          <h2 className="display story__title" id="story-title">
            <span className="mask"><span>The natural</span></span>
            <span className="mask"><span>character</span></span>
            <span className="mask"><span className="it">of Thai sweet</span></span>
            <span className="mask"><span className="it">tamarind.</span></span>
          </h2>
        </header>
        {FRAMES.map((f) => (
          <figure className={`frame frame--${f.shape}`} key={f.label}>
            <div className="frame__img"><img src={f.src} alt={f.alt} loading="lazy" /></div>
            <figcaption>
              <span className="frame__rule" aria-hidden="true" />
              <span className="tech">{f.label}</span>
              <span className="frame__text">{f.text}</span>
            </figcaption>
          </figure>
        ))}
        <div className="story__end" aria-hidden="true" />
      </div>
      <div className="story__progress" aria-hidden="true"><span /></div>
    </section>
  );
}
