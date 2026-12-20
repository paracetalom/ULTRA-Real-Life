import { useRef } from "react";
import { gsap, MQ, splitChars, useSectionMotion } from "../lib/motion";
import { NAV, PRODUCTS, SITE, SPEC } from "../content/site";
import { castLetters, trackLamp } from "../lib/lamp";
import MotionSwitch from "./MotionSwitch";
import "./Footer.css";

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.motion, () => {
      // the closing line assembles letter by letter as the page runs out
      const chars = splitChars(q(".footer__big .mask > span")) as HTMLElement[];
      gsap.from(chars, {
        yPercent: 120, rotateX: -70, transformOrigin: "50% 100% -0.3em", ease: "power3.out", stagger: { each: 0.03 },
        scrollTrigger: { trigger: q(".footer__big")[0], start: "top 95%", end: "bottom 70%", scrub: 0.8 },
      });
      gsap.fromTo(q(".footer__light"), { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
      // and the lamp is still there, picking out the letters it passes
      const offs = [castLetters(chars, { shade: 0.55, reach: 0.5, shadow: false }), trackLamp(q(".footer__light")[0] as HTMLElement)];
      return () => offs.forEach((f) => f());
    });
    mm.add(MQ.calm, () => {
      const chars = splitChars(q(".footer__big .mask > span")) as HTMLElement[];
      const offs = [castLetters(chars, { shade: 0.55, reach: 0.5, shadow: false }), trackLamp(q(".footer__light")[0] as HTMLElement)];
      return () => offs.forEach((f) => f());
    });
    mm.add(MQ.desktop, () => {
      // the footer rises from under the page instead of scrolling in with it
      gsap.fromTo(q(".footer__inner"), { yPercent: -28 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  });

  const c = SITE.contact;
  const contacts = [
    c.email && { label: "Email", value: c.email, href: `mailto:${c.email}` },
    c.whatsapp && { label: "WhatsApp", value: `+${c.whatsapp}`, href: `https://wa.me/${c.whatsapp}` },
    c.line && { label: "LINE", value: c.line, href: `https://line.me/ti/p/~${c.line}` },
  ].filter(Boolean) as { label: string; value: string; href: string }[];

  return (
    <footer className="footer" ref={ref}>
      <div className="footer__light" aria-hidden="true" />
      <div className="footer__inner">
      <p className="footer__big display" aria-label="From Thailand. For the world.">
        <span className="mask"><span>From Thailand.</span></span>
        <span className="mask"><span className="it">For the world.</span></span>
      </p>
      <a className="btn btn--solid footer__cta" href="#contact">Request a quotation <span className="line" aria-hidden="true" /></a>

      <div className="footer__cols">
        <div className="footer__brand">
          <p className="footer__mark">{SITE.brand}</p>
          <p>{SITE.tagline}. Product of Thailand.</p>
        </div>
        <nav aria-label="Products">
          <p className="tech">Products</p>
          <ul>{PRODUCTS.map((p) => <li key={p.id}>{p.status === "available" ? <a href="#product">{p.name}</a> : <span>{p.name} <em>coming later</em></span>}</li>)}</ul>
        </nav>
        <div>
          <p className="tech">Export</p>
          <ul>
            <li>FOB or CIF</li>
            <li>{SPEC.container} container</li>
            <li>Phytosanitary Certificate</li>
            <li><a href={SITE.catalogueUrl}>Catalogue (PDF)</a></li>
          </ul>
        </div>
        <div>
          <p className="tech">Contact</p>
          <ul>
            {contacts.map((x) => <li key={x.label}><a href={x.href}>{x.label}: {x.value}</a></li>)}
            {c.snapchat && <li><a href={`https://www.snapchat.com/add/${c.snapchat}`}>Snapchat: {c.snapchat}</a></li>}
            <li><a href="#contact">Quotation form</a></li>
          </ul>
        </div>
      </div>
      <div className="footer__base">
        <span>© {new Date().getFullYear()} {SITE.brand}</span>
        <nav aria-label="Footer">{NAV.map((n) => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}<MotionSwitch /><a href="#top">Back to top</a></nav>
      </div>
      </div>
    </footer>
  );
}
