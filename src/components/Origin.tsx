import { useRef } from "react";
import { gsap, MQ, useSectionMotion } from "../lib/motion";
import { SITE } from "../content/site";
import tall from "../assets/photos/tree-tall.webp";
import tree from "../assets/photos/tree.webp";
import "./Origin.css";

export default function Origin() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.motion, () => {
      gsap.from(q(".origin__title .mask > span"), {
        yPercent: 108, duration: 1.4, stagger: 0.14, ease: "expo.out",
        scrollTrigger: { trigger: q(".origin__title")[0], start: "top 78%" },
      });
      gsap.fromTo(q(".origin__tall"), { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut",
        scrollTrigger: { trigger: el, start: "top 70%" },
      });
      gsap.fromTo(q(".origin__wide"), { clipPath: "inset(0% 0% 0% 100%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut",
        scrollTrigger: { trigger: q(".origin__wide")[0], start: "top 85%" },
      });
      gsap.from(q(".origin__text > *"), { opacity: 0, y: 24, duration: 1, stagger: 0.12, scrollTrigger: { trigger: q(".origin__text")[0], start: "top 85%" } });
    });
    mm.add(MQ.desktop, () => {
      gsap.to(q(".origin__tall img"), { yPercent: 12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.to(q(".origin__wide"), { yPercent: -22, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.to(q(".origin__title"), { xPercent: -6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  return (
    <section className="origin" ref={ref} aria-labelledby="origin-title">
      <figure className="origin__tall"><img src={tall} alt="A sweet tamarind tree with pods hanging among fine green leaves" loading="lazy" /></figure>
      <h2 className="origin__title display" id="origin-title">
        <span className="mask"><span>From Thailand</span></span>
        <span className="mask"><span className="it">to the world.</span></span>
      </h2>
      <figure className="origin__wide"><img src={tree} alt="Ripe tamarind pods on the branch against the sky" loading="lazy" /></figure>
      <div className="origin__text">
        <p className="origin__coord tech"><span className="origin__tick" aria-hidden="true" />{SITE.origin.place} <span>{SITE.origin.coords}</span></p>
        <p>Sweet tamarind is Thailand's own: a naturally sweet variety of the tamarind tree, eaten straight from the pod. Khuntee is grown and packed in Thailand, then shipped by reefer container to buyers abroad.</p>
      </div>
    </section>
  );
}
