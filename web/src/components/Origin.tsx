import { useRef } from "react";
import { gsap, MQ, riseChars, splitChars, useSectionMotion } from "../lib/motion";
import { SITE } from "../content/site";
import tree from "../assets/photos/tree.webp";
import "./Origin.css";

export default function Origin() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.motion, () => {
      riseChars(splitChars(q(".origin__title .mask > span")), { scrollTrigger: { trigger: q(".origin__title")[0], start: "top 80%" } });
      gsap.from(q(".origin__text > *"), { opacity: 0, y: 24, duration: 1, stagger: 0.12, scrollTrigger: { trigger: q(".origin__text")[0], start: "top 85%" } });
      gsap.from(q(".origin__tick"), { scaleX: 0, transformOrigin: "0 50%", duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: q(".origin__text")[0], start: "top 85%" } });
    });
    // Desktop: the photo opens from a small window to its full height as it rises, tied to the scroll
    mm.add(MQ.desktop, () => {
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top 90%", end: "top 5%", scrub: 1 } })
        .fromTo(q(".origin__tall"), { clipPath: "inset(34% 30% 34% 30%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut" }, 0)
        .fromTo(q(".origin__tall img"), { scale: 1.6 }, { scale: 1, ease: "power2.out" }, 0);
      gsap.fromTo(q(".origin__tall img"), { yPercent: -4 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(q(".origin__title"), { xPercent: -8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(q(".origin__text"), { yPercent: 40 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    mm.add(MQ.mobile, () => {
      gsap.fromTo(q(".origin__tall"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: q(".origin__tall")[0], start: "top 80%" } });
    });
  });

  return (
    <section className="origin" ref={ref} aria-labelledby="origin-title">
      <figure className="origin__tall"><img src={tree} alt="Ripe sweet tamarind pods hanging among fine green leaves" loading="lazy" /></figure>
      <h2 className="origin__title display" id="origin-title">
        <span className="mask"><span>From Thailand</span></span>
        <span className="mask"><span className="it">to the world.</span></span>
      </h2>
      <div className="origin__text">
        <p className="origin__coord tech"><span className="origin__tick" aria-hidden="true" />{SITE.origin.place} <span>{SITE.origin.coords}</span></p>
        <p>Sweet tamarind is Thailand's own: a naturally sweet variety of the tamarind tree, eaten straight from the pod. Khuntee is grown and packed in Thailand, then shipped by reefer container to buyers abroad.</p>
      </div>
    </section>
  );
}
