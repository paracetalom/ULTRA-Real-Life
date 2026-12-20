import { useRef } from "react";
import { gsap, MQ, riseChars, splitChars, useSectionMotion } from "../lib/motion";
import pallets from "../assets/photos/pallets.webp";
import reefer from "../assets/photos/reefer.webp";
import LitPhoto from "./LitPhoto";
import "./Quality.css";

const LOOK = { ambient: 0.34, strength: 1.3, reach: 0.55 };

const LEDGER = [
  { k: "Origin", v: "Product of Thailand." },
  { k: "Documents", v: "Phytosanitary Certificate available." },
  { k: "Trade terms", v: "FOB from a Thai port, or CIF to your destination port." },
  { k: "Equipment", v: "Shipped in 40ft reefer containers, temperature-controlled." },
  { k: "Availability", v: "Held in cold storage, so a container can be booked year-round." },
];

export default function Quality() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.motion, () => {
      riseChars(splitChars(q(".quality__title .mask > span")), { scrollTrigger: { trigger: q(".quality__title")[0], start: "top 80%" } });
      q(".ledger > div").forEach((li) => {
        gsap.from(li.querySelector(".ledger__rule"), { scaleX: 0, duration: 1.1, ease: "expo.inOut", scrollTrigger: { trigger: li, start: "top 88%" } });
        gsap.from(li.querySelectorAll("dt, dd"), { opacity: 0, y: 14, duration: 0.8, stagger: 0.08, delay: 0.25, scrollTrigger: { trigger: li, start: "top 88%" } });
      });
      gsap.fromTo(q(".quality__pallets"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: q(".quality__pallets")[0], start: "top 80%" } });
      gsap.fromTo(q(".quality__reefer"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: q(".quality__reefer")[0], start: "top 85%" } });
    });
    mm.add(MQ.desktop, () => {
      // and back to night as the cartons leave the spec sheet
      gsap.fromTo(el, { backgroundColor: "#f2e8d7" }, { backgroundColor: "#100c09", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } });
      gsap.fromTo(q(".quality__pallets .lit"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".quality__pallets")[0], start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(q(".quality__pallets .lit"), { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(q(".quality__reefer"), { yPercent: 20 }, { yPercent: -20, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  return (
    <section className="quality" id="quality" ref={ref} aria-labelledby="quality-title">
      <h2 className="quality__title display" id="quality-title">
        <span className="mask"><span>Quality</span></span>
        <span className="mask"><span className="it">that travels.</span></span>
      </h2>
      <figure className="quality__pallets">
        <LitPhoto look={LOOK} src={pallets} alt="Pallets stacked with printed sweet tamarind cartons in a warehouse" />
        <figcaption className="tech">Cartons palletised for loading</figcaption>
      </figure>
      <figure className="quality__reefer">
        <LitPhoto look={LOOK} src={reefer} alt="Cartons loaded inside an open reefer container" />
        <figcaption className="tech">Loading a 40ft reefer</figcaption>
      </figure>
      <dl className="ledger">
        {LEDGER.map((r) => (
          <div key={r.k}>
            <span className="ledger__rule" aria-hidden="true" />
            <dt className="tech">{r.k}</dt>
            <dd>{r.v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
