"use client";

import HeroMainContent from "./hero/HeroMainContent";
import HeroToast from "./hero/HeroToast";
import HeroNotification from "./hero/HeroNotification";
import { CosmicStarfield } from "./hero/CosmicStarfield";
import { ForestHorizon } from "./hero/ForestHorizon";
import { ChemistryHorizon } from "./hero/ChemistryHorizon";
import { DarkSkyControls } from "./hero/DarkSkyControls";
import { useThemeStore } from "@/store/theme";

const HeroSection = () => {
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  return (
    <section className="relative flex min-h-[100dvh] w-screen flex-col justify-between items-center overflow-x-clip md:overflow-hidden bg-transparent pt-20 md:pt-24 pb-6 md:pb-10 px-4 md:px-10 gap-4 md:gap-4">
      {/* Interactive Cosmos Starfield Canvas (Dark Mode) / Optical Spectrometer Canvas (Light Mode) */}
      <CosmicStarfield className="absolute inset-0 z-0 pointer-events-none" />

      {/* Horizon Silhouette: Chemistry Lab Glassware (Light Mode) / Pine Forest (Dark Mode) */}
      {isLight ? <ChemistryHorizon className="bottom-0" /> : <ForestHorizon className="bottom-0" />}

      {/* Main Centerpiece: MASC Telescope & Title */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center w-full my-auto py-2 md:py-6">
        <HeroMainContent />
      </div>

      {/* Bottom Row: HeroToast, Dark Mode Sky Selector & Upcoming Event Notification */}
      <div className="relative z-20 w-full flex flex-col md:flex-row justify-between items-stretch md:items-end gap-3 md:gap-4 mt-auto pointer-events-auto">
        <HeroToast />
        {!isLight && <DarkSkyControls />}
        <HeroNotification />
      </div>
    </section>
  );
};

export default HeroSection;
