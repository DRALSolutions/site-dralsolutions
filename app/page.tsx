import { Footer } from "@/components/layout/footer/Footer";
import { Navbar } from "@/components/layout/navbar/Navbar";
import { ScrollTriggerRefresh } from "@/components/motion/ScrollTriggerRefresh";
import { About } from "@/components/sections/about/About";
import { Cta } from "@/components/sections/cta/Cta";
import { Hero } from "@/components/sections/hero/Hero";
import { Projects } from "@/components/sections/projects/Projects";
import { Services } from "@/components/sections/services/Services";
import { Why } from "@/components/sections/why/Why";
import { SECTION_IDS } from "@/lib/sections";

/* A ordem das seções importa: as animações de scroll (pins) são criadas
   na ordem do documento, e algumas atravessam seções vizinhas
   (Hero → Serviços → Projetos; CTA → Rodapé). */
export default function Home() {
  return (
    <>
      <Navbar />
      <main id={SECTION_IDS.top}>
        <Hero />
        <Services />
        <Projects />
        <Why />
        <About />
        <Cta />
      </main>
      <Footer />
      <ScrollTriggerRefresh />
    </>
  );
}
