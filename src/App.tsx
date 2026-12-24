import { useEffect } from "react";
import { goTo, ScrollTrigger } from "@/lib/motion";
import Intro from "@/sections/Intro";
import Nav from "@/sections/Nav";
import Hero from "@/sections/Hero";
import Load from "@/sections/Load";
import Drive from "@/sections/Drive";
import Transformation from "@/sections/Transformation";
import Gallery from "@/sections/Gallery";
import Offer from "@/sections/Offer";
import Pricing from "@/sections/Pricing";
import Results from "@/sections/Results";
import Marquee from "@/sections/Marquee";
import Filter from "@/sections/Filter";
import Apply from "@/sections/Apply";
import Footer from "@/sections/Footer";
import FloatingActions from "@/sections/FloatingActions";
import Guide from "@/sections/Guide";

/* Section order and ids are a contract: the bar in the nav (lib/plates STOPS) and the
   guide engine watch top, load, drive, trans, work, offer, price, results, nope, apply. */
export default function App() {
  /* A shared link like /#apply: the browser jumps before the pinned scenes add their height. */
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => {
      ScrollTrigger.refresh();
      goTo(id, true);
    }, 300);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <Intro />
      <Nav />
      <main id="top" className="flex flex-col gap-[var(--gap)]">
        <Hero />
        <Load />
        <Drive />
        <Transformation />
        <Gallery />
        <Offer />
        <Pricing />
        <Results />
        <Marquee />
        <Filter />
        <Apply />
      </main>
      <Footer />
      <FloatingActions />
      <Guide />
    </>
  );
}
