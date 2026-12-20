import { useState } from "react";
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

export default function App() {
  const [grade, setGrade] = useState<GradeId>("B");
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Origin />
        <ProductStory />
        <Specs grade={grade} onGrade={setGrade} />
        <Quality />
        <GlobalMap />
        <Inquiry grade={grade} onGrade={setGrade} />
      </main>
      <Footer />
      <FloatCta />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
