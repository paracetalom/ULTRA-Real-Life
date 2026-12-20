import { calm, gsap } from "./motion";

/** The one light of the night sections. Everything that is lit (photos, headline letters, glows, dust)
 *  reads this position, so highlights and shadows always agree with each other.
 *  x, y are viewport pixels. `power` is the brightness of the hero lamp (0 = off), raised by the opening. */
export const lamp = { x: 0, y: 0, power: 1 };

/** Sharpness of the relit photos, 1 to 0.5. Lowered step by step on computers that cannot keep up. */
export const quality = { scale: 1 };
let slow = 0, seen = 0;
function watchSpeed(dt: number) {
  if (dt > 120) return; // a hidden tab or a loading hiccup, not a slow computer
  seen++; if (dt > 18.5) slow++;
  if (seen < 50) return;
  if (slow > 20 && quality.scale > 0.5) quality.scale = Math.max(0.5, quality.scale - 0.2);
  seen = slow = 0;
}

type Listener = (moved: boolean) => void;
const listeners = new Set<Listener>();
let held: { x: number; y: number } | null = null; // viewport fractions, set while the opening moves the lamp itself
let pointer: { x: number; y: number; t: number } | null = null;
let running = false;

/** Lets a timeline drive the lamp by hand; pass null to give it back to the pointer. */
export const holdLamp = (at: { x: number; y: number } | null) => { held = at; };

function target(t: number) {
  if (held) return { x: held.x * innerWidth, y: held.y * innerHeight };
  if (pointer && t - pointer.t < 6) return pointer;
  if (calm) return pointer ?? { x: innerWidth * 0.46, y: innerHeight * 0.36 }; // stays where it was left
  // nobody is pointing (or it is a touch screen): the lamp drifts slowly on its own
  const wide = innerWidth > 899;
  return { x: innerWidth * (0.5 + (wide ? 0.3 : 0.42) * Math.sin(t * 0.42)), y: innerHeight * (0.4 + 0.1 * Math.sin(t * 0.67 + 1)) };
}

let moving = false;
let px = -1, py = -1, pp = -1;
const tick = (t: number, dt: number) => {
  if (moving) watchSpeed(dt);
  const to = target(t);
  const k = held ? 1 : 1 - Math.exp(-dt / 260);
  lamp.x += (to.x - lamp.x) * k;
  lamp.y += (to.y - lamp.y) * k;
  const moved = Math.abs(lamp.x - px) + Math.abs(lamp.y - py) > 0.4 || lamp.power !== pp;
  if (moved) { px = lamp.x; py = lamp.y; pp = lamp.power; }
  moving = moved;
  listeners.forEach((f) => f(moved));
};
const onPointer = (e: PointerEvent) => { if (e.pointerType === "mouse") pointer = { x: e.clientX, y: e.clientY, t: gsap.ticker.time }; };

/** Calls `f` every frame. `moved` says whether the lamp changed since the last frame. */
export function onLamp(f: Listener) {
  listeners.add(f);
  if (!running) {
    running = true;
    lamp.x = innerWidth * 0.5; lamp.y = innerHeight * 0.4;
    addEventListener("pointermove", onPointer, { passive: true });
    gsap.ticker.add(tick);
  }
  return () => {
    listeners.delete(f);
    if (!listeners.size) { running = false; removeEventListener("pointermove", onPointer); gsap.ticker.remove(tick); }
  };
}

/** Headline letters catch the lamp: near ones are bright, far ones fall into shade,
 *  and each throws a soft shadow away from the light. */
export function castLetters(chars: HTMLElement[], { reach = 0.62, shade = 0.5, shadow = true } = {}) {
  let last = "", frame = 0;
  const tints = chars.map((c) => getComputedStyle(c).color.match(/[\d.]+/g)!.slice(0, 3).map(Number));
  return onLamp(() => {
    if (frame++ % 3) return; // type does not need a repaint on every frame
    const host = chars[0]?.getBoundingClientRect();
    if (!host || host.bottom < -300 || host.top > innerHeight + 300) return;
    // small changes are invisible but every update repaints the headline, so go in steps
    const key = [lamp.x - host.x, lamp.y - host.y, host.width * 6].map((n) => Math.round(n / 6)).join() + lamp.power.toFixed(2);
    if (key === last) return;
    last = key;
    const boxes = chars.map((c) => c.getBoundingClientRect());
    const R = innerWidth * reach;
    chars.forEach((c, i) => {
      const b = boxes[i];
      const dx = b.x + b.width / 2 - lamp.x, dy = b.y + b.height / 2 - lamp.y;
      const d = Math.hypot(dx, dy), near = Math.max(0, 1 - d / R) * lamp.power;
      const lit = shade + (1 - shade) * Math.min(1, near * 1.35);
      c.style.color = `rgb(${tints[i].map((v) => Math.min(255, v * lit * 1.03) | 0).join(" ")})`;
      if (!shadow) return;
      // shadows grow longer and softer with distance from the lamp
      const len = b.height * Math.min(0.2, 0.03 + (d / R) * 0.2), u = d || 1;
      const sx = (dx / u) * len, sy = (dy / u) * len, a = 0.2 + 0.6 * near;
      c.style.textShadow = `${(sx * 0.4).toFixed(1)}px ${(sy * 0.4).toFixed(1)}px ${(len * 0.22).toFixed(1)}px rgba(6,3,1,${a.toFixed(2)}), ${sx.toFixed(1)}px ${sy.toFixed(1)}px ${(len * 0.7).toFixed(1)}px rgba(6,3,1,${(a * 0.8).toFixed(2)})`;
    });
  });
}

/** Gives an element the lamp position in its own pixels as --lx / --ly, for CSS glows and shadows. */
export function trackLamp(el: HTMLElement) {
  let last = "";
  return onLamp(() => {
    const b = el.getBoundingClientRect();
    if (b.bottom < -200 || b.top > innerHeight + 200) return;
    const x = (lamp.x - b.x).toFixed(0), y = (lamp.y - b.y).toFixed(0);
    if (x + y === last) return;
    last = x + y;
    el.style.setProperty("--lx", `${x}px`); el.style.setProperty("--ly", `${y}px`);
  });
}
