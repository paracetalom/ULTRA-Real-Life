import { useEffect, useState } from "react";
import { NAV, SITE } from "../content/site";
import "./Nav.css";

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > last && y > 200);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav${hidden && !open ? " is-hidden" : ""}${solid ? " is-solid" : ""}${open ? " is-open" : ""}`}>
      <a className="nav__brand" href="#top" aria-label={`${SITE.brand}, back to top`}>
        <span className="nav__mark">{SITE.brand}</span>
        <span className="nav__rule" aria-hidden="true" />
        <span className="nav__tag">{SITE.tagline}</span>
      </a>
      <nav className="nav__links" aria-label="Main" id="menu">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)}>{n.label}</a>
        ))}
        <a className="nav__cta-m" href="#contact" onClick={() => setOpen(false)}>Request a quotation</a>
      </nav>
      <a className="btn btn--solid nav__cta" href="#contact">Request a quotation <span className="line" aria-hidden="true" /></a>
      <button className="nav__toggle" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <span aria-hidden="true" className="nav__bars" />
      </button>
    </header>
  );
}
