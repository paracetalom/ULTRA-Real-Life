import { gsap, MQ } from "./motion";

/** Buttons lean toward the pointer, catch its light (--bx, --by), and spring back when it leaves. Fine pointers only. */
export function startMagnetic(selector = ".btn") {
  const mm = gsap.matchMedia();
  mm.add(MQ.pointer, () => {
    const offs: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>(selector).forEach((b) => {
      const pull = 0.28;
      const x = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3.out" });
      const y = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--bx", `${e.clientX - r.left}px`); b.style.setProperty("--by", `${e.clientY - r.top}px`);
        x((e.clientX - r.left - r.width / 2) * pull);
        y((e.clientY - r.top - r.height / 2) * pull * 1.4);
      };
      const leave = () => gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: true });
      b.addEventListener("pointermove", move);
      b.addEventListener("pointerleave", leave);
      offs.push(() => { b.removeEventListener("pointermove", move); b.removeEventListener("pointerleave", leave); gsap.set(b, { clearProps: "transform" }); });
    });
    return () => offs.forEach((f) => f());
  });
  return () => mm.revert();
}
