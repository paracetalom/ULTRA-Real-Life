import { useEffect, useRef, type ImgHTMLAttributes } from "react";
import { lamp, onLamp, quality } from "../lib/lamp";
import { Relight, type Look } from "../lib/relight";
import "./LitPhoto.css";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  /** Relief map from scripts/build-relief.py. Without one the lamp only brightens and dims the photo. */
  relief?: string;
  look?: Look;
  /** Follow the hero lamp's brightness (the opening switches it on). */
  hero?: boolean;
};

const ready = (img: HTMLImageElement) =>
  img.complete && img.naturalWidth ? Promise.resolve() : new Promise<void>((ok, no) => { img.addEventListener("load", () => ok(), { once: true }); img.addEventListener("error", no, { once: true }); });

/** A photo lit by the shared lamp. Falls back to the plain photo without WebGL. */
export default function LitPhoto({ src, relief, look, hero = false, ...img }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const photo = el.querySelector("img")!, canvas = el.querySelector("canvas")!;
    let alive = true, near = false, started = false, light: Relight | null = null, off = () => {};

    const start = async () => {
      started = true;
      try {
        let map: HTMLImageElement | null = null;
        if (relief) { map = new Image(); map.src = relief; }
        await Promise.all([ready(photo), map && ready(map)]);
        if (!alive) return;
        light = Relight.create(canvas, photo, map, look ?? {});
        if (!light) return;
        // the two hero layers take turns, so each frame only draws one of them
        let frame = look?.cutout ? 1 : 0;
        off = onLamp(() => {
          if (!near || (hero && el.classList.contains("is-lit") && frame++ % 2)) return;
          light!.draw(lamp.x, lamp.y, hero ? lamp.power : 1, canvas.getBoundingClientRect(), quality.scale);
          el.classList.add("is-lit");
        });
      } catch { /* the plain photo stays */ }
    };
    // photos are only prepared and drawn around the time they are on screen
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !started) start(); }, { rootMargin: "30% 30%" });
    io.observe(el);
    const lost = () => { light?.stop(); off(); el.classList.remove("is-lit"); };
    canvas.addEventListener("webglcontextlost", lost);
    return () => { alive = false; io.disconnect(); off(); light?.stop(); canvas.removeEventListener("webglcontextlost", lost); el.classList.remove("is-lit"); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, relief]);

  return <span className="lit" ref={ref}><img src={src} {...img} /><canvas aria-hidden="true" /></span>;
}
