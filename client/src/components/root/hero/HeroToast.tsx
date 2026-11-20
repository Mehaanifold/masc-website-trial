"use client";

import { TypingAnimation } from "@/components/ui/typing-animation";
import { useThemeStore } from "@/store/theme";

const phrases = [
  "Curiosity meets discovery.",
  "Exploring ideas that shape our world.",
  "Wonder sparks understanding.",
  "Questions become possibilities.",
  "Learning becomes creation.",
  "Together, we inspire what's next.",
];

const HeroToast = () => {
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  return (
    <div
      className={`w-full md:w-[40vw] cursor-target flex flex-col p-3 sm:p-3.5 backdrop-blur-md transition-all duration-300 ${
        isLight
          ? "bg-white/90 border border-black/15 text-neutral-900"
          : "bg-[#020512]/80 border border-white/12 text-white"
      }`}
    >
      <div className="flex items-center gap-1.5 min-h-[1.5rem] sm:min-h-[1.75rem] overflow-hidden">
        <span
          className="font-mono text-xs sm:text-sm font-semibold select-none shrink-0"
          style={{ color: "var(--accent, #E5383B)" }}
        >
          #
        </span>
        <TypingAnimation
          words={phrases}
          typeSpeed={50}
          deleteSpeed={25}
          pauseDelay={2600}
          startOnView={false}
          blinkCursor={true}
          loop
          className={`uppercase text-[11px] sm:text-xs md:text-sm select-none font-display font-medium tracking-wide ${
            isLight ? "text-neutral-900" : "text-white"
          }`}
        />
      </div>
      <p
        className={`font-body text-[11px] sm:text-[13px] leading-relaxed mt-1 sm:mt-1.5 max-w-[65ch] line-clamp-2 md:line-clamp-none ${
          isLight ? "text-neutral-700" : "text-neutral-400"
        }`}
      >
        MASC is a club fostering curiosity, critical thinking, and innovation through workshops, competitions, projects,
        and hands-on exploration.
      </p>
    </div>
  );
};

export default HeroToast;
