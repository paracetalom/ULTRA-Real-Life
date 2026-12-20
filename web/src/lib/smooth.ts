import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./motion";

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Inertial scrolling, driven by GSAP's ticker so ScrollTrigger scrubs stay in step with it.
 *  Off for reduced motion. Touch devices keep their native scrolling. */
export function startSmoothScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  lenis = new Lenis({ duration: 1.2, anchors: { offset: 0 }, autoRaf: false });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
}
