"use client";

import { useState } from "react";
import HeroMainContent from "./hero/HeroMainContent";
import HeroToast from "./hero/HeroToast";
import HeroNotification from "./hero/HeroNotification";
import { TelescopeBeam } from "./hero/TelescopeBeam";
import { ForestHorizon } from "./hero/ForestHorizon";
import { ParticleLife } from "./hero/ParticleLife";
import { DarkSkyControls } from "./hero/DarkSkyControls";
import { DEFAULT_SKY_VIEW, ThaneSkyPanorama } from "./hero/ThaneSkyPanorama";
import { useThemeStore } from "@/store/theme";

const HeroSection = () => {
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const [skyView, setSkyView] = useState(DEFAULT_SKY_VIEW);
  return (
    <section className="relative flex min-h-[100dvh] w-screen flex-col justify-between items-center gap-4 overflow-x-clip bg-transparent px-4 pb-6 pt-20 md:overflow-hidden md:px-10 md:pb-10 md:pt-24">
      {isLight ? <ParticleLife /> : (
        <>
          <ThaneSkyPanorama view={skyView} setView={setSkyView} />
          <TelescopeBeam />
          <ForestHorizon className="bottom-0" />
        </>
      )}

      <div className="pointer-events-none relative z-20 my-auto flex w-full flex-1 flex-col items-center justify-center py-2 md:py-6 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_.cursor-target]:pointer-events-auto [&_#masc-telescope-clickable]:pointer-events-auto">
        <HeroMainContent />
        {!isLight && <DarkSkyControls view={skyView} resetView={() => setSkyView(DEFAULT_SKY_VIEW)} />}
      </div>

      <div className="pointer-events-none relative z-20 mt-auto flex w-full flex-col items-stretch justify-between gap-3 md:flex-row md:items-end md:gap-4 [&>*]:pointer-events-auto">
        <HeroToast />
        <HeroNotification />
      </div>
    </section>
  );
};

export default HeroSection;
