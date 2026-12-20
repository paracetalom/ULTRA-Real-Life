import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: "power3.out" });

export { gsap, ScrollTrigger, SplitText };

/* ---- calm or full motion ----
   The computer's "reduce motion" setting decides, until the visitor chooses on the page (MotionSwitch) or
   through the address (?motion=on / ?motion=off). Calm keeps the lighting, which only answers the pointer,
   and drops everything that travels by itself or with the scroll. CSS reads the same choice as html.calm. */
const KEY = "khunteeMotion";
export const calm = (() => {
  const asked = new URLSearchParams(location.search).get("motion");
  try {
    if (asked === "on" || asked === "off") localStorage.setItem(KEY, asked);
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "off";
  } catch { /* private mode */ }
  return asked ? asked === "off" : matchMedia("(prefers-reduced-motion: reduce)").matches;
})();
document.documentElement.classList.toggle("calm", calm);

export function setMotion(on: boolean) {
  const url = new URL(location.href);
  url.searchParams.delete("motion"); url.hash = "";
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { url.searchParams.set("motion", on ? "on" : "off"); }
  // start again from the top, with the opening when motion was switched on
  try { sessionStorage.removeItem("khunteeIntroSeen"); } catch { /* private mode */ }
  location.replace(url);
}

const when = (query: string, wanted = !calm) => (wanted ? query : "not all");
export const MQ = {
  motion: when("all"),
  calm: when("all", calm),
  desktop: when("(min-width: 900px)"),
  mobile: when("(max-width: 899px)"),
  pointer: when("(pointer: fine)"),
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
