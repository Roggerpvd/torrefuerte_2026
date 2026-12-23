import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { Services } from "@/components/Services";
import { Trust } from "@/components/Trust";
import { WhatsAppFab } from "@/components/WhatsAppFab";

export default function Home() {
  return (
    <>
      <Hero />
      <Trust />
      <Services />
      <Projects />
      <About />
      <Contact />
      <WhatsAppFab />
    </>
  );
}
