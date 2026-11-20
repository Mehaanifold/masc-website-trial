"use client";

import { useThemeStore } from "@/store/theme";

const AboutSection = () => {
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  return (
    <section
      id="about"
      className={`scroll-mt-20 min-h-[60vh] md:min-h-[70vh] w-screen flex flex-col md:flex-row justify-around items-center px-5 md:px-20 bg-transparent py-16 md:py-0 transition-colors duration-300 ${isLight ? "border-t border-black/12 text-neutral-900" : "border-t border-white/10 text-white"
        }`}
    >
      <div className="w-full md:w-1/2">
        <span className="flex flex-nowrap gap-2 justify-start items-center">
          <div
            className="size-2 rounded-full transition-colors duration-300"
            style={{ backgroundColor: "var(--accent, #E5383B)" }}
          />
          <span
            className={`text-xs p-1 font-display tracking-wider uppercase ${isLight ? "text-neutral-600" : "text-neutral-400"
              }`}
          >
            Idea Behind MASC
          </span>
        </span>

        <h3
          className={`cursor-target font-display text-2xl md:text-4xl lg:text-5xl md:max-w-lg flex flex-col justify-start items-start font-bold tracking-tight mt-3 uppercase ${isLight ? "text-neutral-900" : "text-white"
            }`}
        >
          <span className="flex flex-row">
            EXPLORING THE <span className="flex ml-2 md:hidden">BEAUTY OF</span>
          </span>
          <span className="hidden md:flex">BEAUTY OF</span>
          <span
            className="transition-colors duration-300"
            style={{ color: "var(--accent-text, #E5383B)" }}
          >
            MATHS AND SCIENCES
          </span>
        </h3>
      </div>

      <div className="w-full md:w-1/2 mt-8 md:mt-0">
        <div className="flex flex-col justify-around space-y-6 md:space-y-7 md:p-2 md:max-w-xl">
          <p
            className={`font-body normal-case text-sm md:text-base leading-[1.65] max-w-[65ch] ${isLight ? "text-neutral-700" : "text-neutral-300"
              }`}
          >
            MASC is a student-led Mathematics and Science Club that brings together curious minds through workshops,
            competitions, and innovative projects. Our goal is not just to organize events, but to inspire curiosity and
            encourage learning beyond the classroom.
          </p>

          <p
            className={`font-body normal-case text-sm md:text-base leading-[1.65] max-w-[65ch] ${isLight ? "text-neutral-700" : "text-neutral-300"
              }`}
          >
            Every event is designed to spark ideas, challenge perspectives, and bring students together to explore,
            create, and discover. Because the best learning begins with a question.
          </p>

          {/* Academic Pillars: Subtle Maths & Science Touch */}
          <div
            className={`grid grid-cols-2 gap-4 pt-5 border-t ${isLight ? "border-black/12" : "border-white/10"
              }`}
          >
            <div className="flex flex-col">
              <span
                className="text-[10px] font-display uppercase tracking-widest"
                style={{ color: "var(--accent-text, #E5383B)" }}
              >
                01 / MATHEMATICS
              </span>
              <span className={`text-xs md:text-sm font-body mt-0.5 font-medium ${isLight ? "text-neutral-900" : "text-neutral-200"}`}>
                Analysis & Applied Logic
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="text-[10px] font-display uppercase tracking-widest"
                style={{ color: "var(--accent-text, #E5383B)" }}
              >
                02 / PHYSICS
              </span>
              <span className={`text-xs md:text-sm font-body mt-0.5 font-medium ${isLight ? "text-neutral-900" : "text-neutral-200"}`}>
                Cosmology & Optics
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="text-[10px] font-display uppercase tracking-widest"
                style={{ color: "var(--accent-text, #E5383B)" }}
              >
                03 / COMPUTATION
              </span>
              <span className={`text-xs md:text-sm font-body mt-0.5 font-medium ${isLight ? "text-neutral-900" : "text-neutral-200"}`}>
                Modeling & Algorithms
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="text-[10px] font-display uppercase tracking-widest"
                style={{ color: "var(--accent-text, #E5383B)" }}
              >
                04 / DISCOVERY
              </span>
              <span className={`text-xs md:text-sm font-body mt-0.5 font-medium ${isLight ? "text-neutral-900" : "text-neutral-200"}`}>
                Experiments & Research
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
