import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: "power3.out" });

export { gsap, ScrollTrigger, SplitText };

export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
  pointer: "(pointer: fine) and (prefers-reduced-motion: no-preference)",
};

/** Runs GSAP setup scoped to a section and cleans it up on unmount.
 *  `setup` receives a gsap.matchMedia so each section can define desktop / mobile / reduced-motion choreography. */
export function useSectionMotion(scope: RefObject<HTMLElement | null>, setup: (mm: gsap.MatchMedia, el: HTMLElement) => void) {
  useLayoutEffect(() => {
    const el = scope.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    setup(mm, el);
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Splits headline lines (`.mask > span`) into letters. Call inside a matchMedia block so it is reverted with it.
 *  SplitText keeps an aria-label on each line, so screen readers still hear whole words. */
export function splitChars(targets: gsap.DOMTarget) {
  return SplitText.create(targets, { type: "words,chars", wordsClass: "wd", charsClass: "ch" }).chars;
}

/** The signature letter reveal: letters rise out of their line mask with a slight forward tilt. */
export function riseChars(chars: Element[], vars: gsap.TweenVars = {}) {
  return gsap.from(chars, {
    yPercent: 115, rotate: 6, transformOrigin: "0% 100%",
    duration: 1.25, ease: "expo.out", stagger: { each: 0.022 }, ...vars,
  });
}

/* ---- intro handshake: the preloader opens the curtain, then the hero plays ---- */
let introResolve: () => void = () => {};
export const introDone = new Promise<void>((r) => { introResolve = r; });
export const markIntroDone = () => introResolve();
