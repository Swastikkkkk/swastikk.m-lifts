import { useEffect } from "react";
import { goTo, ScrollTrigger } from "@/lib/motion";
import Intro from "@/sections/Intro";
import Nav from "@/sections/Nav";
import Hero from "@/sections/Hero";
import Drive from "@/sections/Drive";
import Transformation from "@/sections/Transformation";
import Gallery from "@/sections/Gallery";
import Offer from "@/sections/Offer";
import Pricing from "@/sections/Pricing";
import Filter from "@/sections/Filter";
import Apply from "@/sections/Apply";
import Footer from "@/sections/Footer";
import FloatingActions from "@/sections/FloatingActions";

/* The opening lift, one photo, the film, the photos, the plans, the form. Section ids are used by the menu (lib/stops) and by shared links. */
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
        <Drive />
        <Transformation />
        <Gallery />
        <Offer />
        <Pricing />
        <Filter />
        <Apply />
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
