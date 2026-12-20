import { useEffect, useState } from "react";

/** Mobile-only quotation button for visitors arriving from Snapchat and other social apps. */
export default function FloatCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const targets = [document.getElementById("contact"), document.querySelector("footer")].filter(Boolean) as Element[];
    const seen = new Set<Element>();
    let pastHero = false, atForm = false;
    const update = () => setShow(pastHero && !atForm);
    const onScroll = () => { pastHero = window.scrollY > window.innerHeight * 0.8; update(); };
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      atForm = seen.size > 0; update();
    }, { threshold: 0.05 });
    targets.forEach((t) => io.observe(t));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return (
    <a className={`float-cta btn btn--solid${show ? " is-on" : ""}`} href="#contact" aria-hidden={!show} tabIndex={show ? 0 : -1}>
      Request a quotation <span className="line" aria-hidden="true" />
    </a>
  );
}
