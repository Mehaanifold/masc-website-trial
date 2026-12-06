"use client";

import React, { useEffect, useState } from "react";
import { useThemeStore } from "@/store/theme";

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("masc-theme") as "dark" | "light" | null;
    const initialTheme = saved === "light" ? "light" : "dark";
    setTheme(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);
    if (initialTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    }
  }, [setTheme]);

  useEffect(() => {
    if (mounted) {
      document.documentElement.setAttribute("data-theme", theme);
      if (theme === "light") {
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
      } else {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      }
    }
  }, [theme, mounted]);

  const isLight = mounted && theme === "light";

  return (
    <div
      data-theme={isLight ? "light" : "dark"}
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${
        isLight
          ? "bg-[var(--background)] text-[var(--foreground)] selection:bg-red-500/20 selection:text-neutral-900"
          : "bg-[#020512] text-white selection:bg-red-500/30 selection:text-red-200"
      }`}
    >
      {/* Deep Atmospheric Midnight Gradient for Dark Mode */}
      {!isLight && (
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background: "radial-gradient(ellipse at 50% 30%, #061130 0%, #030818 55%, #02040c 100%)",
          }}
        />
      )}

      {isLight && (
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 12% 14%, rgba(198, 40, 40, 0.045), transparent 34%), radial-gradient(ellipse at 84% 76%, rgba(88, 125, 151, 0.07), transparent 38%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: "auto",
            backgroundPosition: "center",
          }}
        />
      )}

      {/* Subtle Ambient Engineering Grid Texture */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: isLight
            ? "linear-gradient(to right, rgba(0,0,0,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.035) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col justify-between">{children}</div>
    </div>
  );
};

export default ThemeProvider;
