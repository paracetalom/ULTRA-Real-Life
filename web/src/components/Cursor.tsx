import { useEffect, useRef } from "react";
import { gsap, MQ } from "../lib/motion";
import "./Cursor.css";

/** A ring that trails the pointer (the system cursor stays visible).
 *  It widens over links and buttons, and shows a word over elements with data-cursor. Fine pointers only. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add(MQ.pointer, () => {
      const label = el.querySelector(".cursor__label") as HTMLElement;
      const x = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });
      let shown = false;
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) { gsap.set(el, { x: e.clientX, y: e.clientY }); gsap.to(el, { opacity: 1, duration: 0.3 }); shown = true; }
        x(e.clientX); y(e.clientY);
      };
      const over = (e: PointerEvent) => {
        const t = e.target as Element;
        const word = t.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
        const hot = !!t.closest("a, button, label, input, textarea, select");
        el.classList.toggle("is-hot", hot && !word);
        el.classList.toggle("is-word", !!word);
        if (word) label.textContent = word;
      };
      const leave = () => { gsap.to(el, { opacity: 0, duration: 0.3 }); shown = false; };
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerover", over, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerover", over);
        document.documentElement.removeEventListener("pointerleave", leave);
      };
    });
    return () => mm.revert();
  }, []);

  return <div className="cursor" ref={ref} aria-hidden="true"><span className="cursor__ring" /><span className="cursor__label tech" /></div>;
}
