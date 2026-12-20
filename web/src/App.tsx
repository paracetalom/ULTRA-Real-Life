import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Origin from "./components/Origin";
import ProductStory from "./components/ProductStory";
import Specs, { type GradeId } from "./components/Specs";
import Quality from "./components/Quality";
import GlobalMap from "./components/GlobalMap";
import Inquiry from "./components/Inquiry";
import Footer from "./components/Footer";
import FloatCta from "./components/FloatCta";
import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
import Marquee from "./components/Marquee";
import { introDone, ScrollTrigger } from "./lib/motion";
import { getLenis, startSmoothScroll } from "./lib/smooth";
import { startMagnetic } from "./lib/magnetic";
import { SPEC } from "./content/site";

export default function App() {
  const [grade, setGrade] = useState<GradeId>("B");

  useEffect(() => {
    const stopSmooth = startSmoothScroll();
    const stopMagnetic = startMagnetic();
    // hold the page still behind the opening curtain
    getLenis()?.stop();
    introDone.then(() => getLenis()?.start());
    // late layout shifts (fonts, lazy images) move pin positions: re-measure once everything has loaded
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    addEventListener("load", refresh);
    return () => { stopSmooth(); stopMagnetic(); removeEventListener("load", refresh); };
  }, []);
  return (
    <>
      <Preloader />
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Origin />
        <Marquee items={["Thai sweet tamarind", "Product of Thailand", `${SPEC.cartonKg} kg cartons`, "FOB or CIF"]} />
        <ProductStory />
        <Specs grade={grade} onGrade={setGrade} />
        <Quality />
        <Marquee tone="earth" items={["Phytosanitary Certificate", "40 ft reefer", "Middle East", "Asia", "Europe"]} />
        <GlobalMap />
        <Inquiry grade={grade} onGrade={setGrade} />
      </main>
      <Footer />
      <FloatCta />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
