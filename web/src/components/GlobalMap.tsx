import { useMemo, useRef, useState } from "react";
import { gsap, MQ, riseChars, splitChars, useSectionMotion } from "../lib/motion";
import { MARKETS, type MarketId } from "../content/site";
import dots from "../content/worldDots.json";
import "./GlobalMap.css";

// Map space: x = longitude + 180, y = 75 - latitude (see scripts/build-world-dots.mjs)
const P = (lon: number, lat: number) => [lon + 180, 75 - lat] as const;
const TH = P(100.9, 13.1); // Laem Chabang, Thailand
const HUBS: Record<MarketId, { name: string; at: readonly [number, number] }[]> = {
  me: [{ name: "Jebel Ali", at: P(55.0, 25.0) }, { name: "Dammam", at: P(50.1, 26.4) }],
  as: [{ name: "Nhava Sheva", at: P(72.9, 18.9) }, { name: "Port Klang", at: P(101.4, 3.0) }, { name: "Shanghai", at: P(121.5, 31.2) }],
  eu: [{ name: "Rotterdam", at: P(4.1, 51.9) }],
};
const arc = (a: readonly [number, number], b: readonly [number, number]) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return `M${a[0]} ${a[1]} Q${mx} ${my - d * 0.32} ${b[0]} ${b[1]}`;
};

export default function GlobalMap() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState<MarketId | null>(null);
  const grid = useMemo(() => dots as [number, number, string][], []);

  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.mobile, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: q(".map")[0], start: "top 75%" } });
      tl.from(q(".map__land"), { opacity: 0, duration: 1.4, ease: "power1.inOut" })
        .from(q(".map__arc"), { strokeDashoffset: 1, duration: 1.6, stagger: 0.12, ease: "power2.inOut" }, 0.5)
        .from(q(".map__hub"), { opacity: 0, duration: 0.6, stagger: 0.08 }, 1.4);
    });
    // Desktop: the camera starts close on Thailand and pulls back to the world while the routes draw out, tied to the scroll
    mm.add(MQ.desktop, () => {
      const origin = `${((TH[0] - 0) / 360) * 100}% ${((TH[1] - 6) / 124) * 100}%`;
      gsap.timeline({ scrollTrigger: { trigger: q(".map")[0], start: "top 90%", end: "bottom 60%", scrub: 1 } })
        .fromTo(q(".map svg"), { scale: 3.2, transformOrigin: origin }, { scale: 1, ease: "power2.inOut", duration: 1 }, 0)
        .from(q(".map__land"), { opacity: 0.2, duration: 0.4, ease: "none" }, 0)
        .from(q(".map__arc"), { strokeDashoffset: 1, duration: 0.45, stagger: 0.07, ease: "none" }, 0.35)
        .from(q(".map__hub"), { opacity: 0, scale: 0, transformOrigin: "50% 50%", duration: 0.2, stagger: 0.05 }, 0.6)
        .from(q(".market"), { opacity: 0, x: -30, duration: 0.3, stagger: 0.06 }, 0.2);
    });
    mm.add(MQ.motion, () => {
      riseChars(splitChars(q(".global__title .mask > span")), { scrollTrigger: { trigger: q(".global__title")[0], start: "top 80%" } });
    });
  });

  return (
    <section className="global" id="export" ref={ref} aria-labelledby="global-title">
      <h2 className="global__title display" id="global-title">
        <span className="mask"><span>One origin.</span></span>
        <span className="mask"><span className="it">Global opportunity.</span></span>
      </h2>

      <div className="global__body">
        <div className="global__copy">
          <p>We sell to importers, wholesale distributors and traders. Our main markets are the Middle East and Asia, and we have shipped to Europe. Tell us your port and we will quote FOB or CIF.</p>
          <ul className="markets" aria-label="Markets">
            {MARKETS.map((m) => (
              <li key={m.id}>
                <button type="button" className="market" aria-pressed={active === m.id}
                  onMouseEnter={() => setActive(m.id)} onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(m.id)} onBlur={() => setActive(null)}
                  onClick={() => setActive(active === m.id ? null : m.id)}>
                  <span className="market__name">{m.name}</span>
                  <span className="market__line">{m.line} <span>{m.ports}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <figure className={`map${active ? " has-active" : ""}`} data-active={active ?? ""}>
          <svg viewBox="0 6 360 124" role="img" aria-label="World map with routes from Thailand to the Middle East, Asia and Europe">
            <g className="map__land">
              {grid.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={0.62} className={r ? `r-${r}` : undefined} />)}
            </g>
            {(Object.keys(HUBS) as MarketId[]).map((k) => (
              <g key={k} className={`map__route route-${k}`}>
                {HUBS[k].map((h) => <path key={h.name} className="map__arc" pathLength={1} d={arc(TH, h.at)} />)}
                {HUBS[k].map((h, i) => <path key={h.name + "-ship"} className="map__ship" style={{ animationDelay: `${-i * 2.3}s` }} pathLength={1} d={arc(TH, h.at)} />)}
                {HUBS[k].map((h) => (
                  <g key={h.name + "-hub"} className="map__hub">
                    <circle cx={h.at[0]} cy={h.at[1]} r={1.3} />
                    <text x={h.at[0]} y={h.at[1] - 3} textAnchor="middle">{h.name}</text>
                  </g>
                ))}
              </g>
            ))}
            <g className="map__origin">
              <circle cx={TH[0]} cy={TH[1]} r={5} className="map__pulse" />
              <circle cx={TH[0]} cy={TH[1]} r={1.8} />
              <text x={TH[0] + 4} y={TH[1] + 1.5}>Thailand</text>
            </g>
          </svg>
          <figcaption className="tech">Example destination ports. We quote to any port you name.</figcaption>
        </figure>
      </div>
    </section>
  );
}
