import AboutSection from "@/components/root/AboutSection";
import BlogSection from "@/components/root/BlogSection";
import EventSection from "@/components/root/EventSection";
import HeroSection from "@/components/root/HeroSection";
import TeamSection from "@/components/root/TeamSection";
import { HomeThemeWrapper } from "@/components/root/HomeThemeWrapper";
import { Marquee } from "@/components/ui/marquee";
import { poppins } from "@/lib/fonts";
import { Metadata } from "next";

export const metadata: Metadata = {
  description:
    "MASC is the Maths & Applied Sciences Club at APSIT, bringing students together through mathematics, science, technology, events, workshops, and exploration.",
  alternates: {
    canonical: "/",
  },
};

const Rootpage = () => {
  return (
    <HomeThemeWrapper>
      <HeroSection />
      <AboutSection />
      <Marquee className="border-y border-black/10 dark:border-white/10 select-none bg-transparent py-4">
        <p
          className={`font-display text-[9vh] md:text-[14vh] font-bold text-neutral-900/90 dark:text-white/90 [-webkit-text-stroke:1px_rgba(0,0,0,0.15)] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.25)] uppercase tracking-wider`}
        >
          <span className={`${poppins.className} hidden md:flex items-center gap-6`}>
            <span>Minds Behind masc</span>
            <span className="text-2xl text-[var(--accent)]">•</span>
          </span>
          <span className={`${poppins.className} md:hidden flex items-center gap-4`}>
            <span>Team masc</span>
            <span className="text-xl text-[var(--accent)]">•</span>
          </span>
        </p>
      </Marquee>
      <TeamSection />
      <EventSection />
      <BlogSection />
    </HomeThemeWrapper>
  );
};

export default Rootpage;
