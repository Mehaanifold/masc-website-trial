"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import axiosInstance from "@/services/axios";
import { ParticleLife } from "@/components/root/hero/ParticleLife";
import { getTeamColor } from "@/lib/teamColors";
import { useThemeStore } from "@/store/theme";
import { TEAM_DATA, TeamDataType, MemberDataType } from "@/lib/teamData";

const isValidTeamData = (data: unknown): data is Record<string, TeamDataType> => {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const values = Object.values(data as Record<string, unknown>);
  return (
    values.length > 0 &&
    values.some((t) => typeof t === "object" && t !== null && Array.isArray((t as TeamDataType).members))
  );
};

const TeamSection = () => {
  const [activeTeam, setActiveTeam] = useState("Core");
  const [hoveredTeam, setHoveredTeam] = useState<string | null>(null);
  const [tappedMemberId, setTappedMemberId] = useState<string | null>(null);
  const [tappedTeam, setTappedTeam] = useState<string | null>(null);
  const [fallbackAccent, setFallbackAccent] = useState<string | null>(null);
  const [teamData, setTeamData] = useState<Record<string, TeamDataType>>(TEAM_DATA);
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const tabsRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fetchTeamJson = async () => {
      try {
        const { data } = await axiosInstance.get("/teams");
        if (isValidTeamData(data)) {
          setTeamData(data);
          return;
        }
      } catch {
        // Fall back to static /team.json when backend /teams is unavailable
      }

      try {
        const { data } = await axios.get("/team.json", { withCredentials: false });
        if (isValidTeamData(data)) {
          setTeamData(data);
          return;
        }
      } catch {
        // Fall back to bundled TEAM_DATA
      }

      setTeamData(TEAM_DATA);
    };

    fetchTeamJson();
  }, []);

  useEffect(() => {
    if (!sectionRef.current) return;
    const accent = getComputedStyle(sectionRef.current).getPropertyValue("--accent").trim();
    if (accent) setFallbackAccent(accent);
  }, [activeTeam, theme]);

  const teamKeys = Object.keys(teamData);
  const currentTeam = teamData[activeTeam];
  const highlightedTeam = hoveredTeam ?? tappedTeam;
  const highlightedColor = highlightedTeam ? getTeamColor(highlightedTeam, fallbackAccent) : null;

  const handleSelectTeam = (name: string) => {
    setActiveTeam(name);
    setHoveredTeam(null);
    setTappedTeam(null);
    setTappedMemberId(null);
  };

  return (
    teamData && teamKeys.length > 0 && (
      <section
        id="team"
        ref={sectionRef}
        data-team={activeTeam.toLowerCase()}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest(".team-card")) {
            setTappedTeam(null);
            setTappedMemberId(null);
          }
        }}
        className={`relative overflow-hidden scroll-mt-20 w-screen min-h-[75vh] flex flex-col justify-start items-center py-10 px-4 md:px-10 transition-colors duration-300 border-b ${
          isLight ? "border-black/12 bg-transparent text-neutral-900" : "border-white/10 bg-transparent text-white"
        }`}
      >
        {isLight && (
          <ParticleLife
            mode="team"
            teams={teamKeys}
            highlightedTeam={highlightedTeam}
            highlightedColor={highlightedColor}
          />
        )}

        {/* Section Header */}
        <div className="pointer-events-none relative z-10 w-full max-w-6xl flex flex-col md:flex-row justify-between items-start md:items-end gap-3 mb-7">
          <h2
            className={`text-2xl md:text-4xl font-display font-bold uppercase tracking-tight ${
              isLight ? "text-neutral-900" : "text-white"
            }`}
          >
            Meet The <span style={{ color: isLight ? "#C62828" : "#E5383B" }}>Minds</span>
          </h2>

          {currentTeam && (
            <p
              className={`font-body text-xs sm:text-sm max-w-[65ch] leading-relaxed text-left md:text-right ${
                isLight ? "text-neutral-600" : "text-neutral-400"
              }`}
            >
              {currentTeam.description}
            </p>
          )}
        </div>

        {/* Tab Navigation Strip: Proper padding, min-width, no overlap, smooth horizontal scroll */}
        <div className="relative z-10 w-full max-w-6xl mb-8">
          <div
            ref={tabsRef}
            className={`flex flex-row flex-nowrap items-center gap-2 overflow-x-auto pb-3 pt-1 scrollbar-none border-b ${
              isLight ? "border-black/10" : "border-white/10"
            }`}
          >
            {teamKeys.map((name) => {
              const isActive = name === activeTeam;
              return (
                <button
                  key={name}
                  onClick={() => handleSelectTeam(name)}
                  data-team={name.toLowerCase()}
                  className={`relative cursor-target shrink-0 px-4 py-2 text-xs md:text-sm font-display tracking-wider uppercase transition-colors duration-200 whitespace-nowrap rounded-t-sm ${
                    isActive
                      ? isLight
                        ? "text-neutral-950 font-bold"
                        : "text-white font-bold"
                      : isLight
                      ? "text-neutral-500 hover:text-neutral-900"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <span>{name}</span>

                  {/* Active Tab Indicator using per-team var(--accent) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTeamTab"
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] transition-colors duration-300"
                      style={{ backgroundColor: "var(--accent, #E5383B)" }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Members Cards Row / Grid with 250ms ease hover & desaturated-to-color transition */}
        <div className="pointer-events-none relative z-10 w-full max-w-6xl flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {currentTeam && (
              <motion.div
                key={activeTeam}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="flex flex-wrap justify-center items-stretch gap-4 md:gap-5 py-4 w-full"
              >
                {currentTeam.members.map((member) => {
                  const cardKey = `${activeTeam}:${member.name}`;
                  const isTapped = tappedMemberId === cardKey;
                  return (
                    <TeamMemberCard
                      key={member.name}
                      member={member}
                      isLight={isLight}
                      isTapped={isTapped}
                      onHoverStart={() => setHoveredTeam(activeTeam)}
                      onHoverEnd={() => setHoveredTeam((prev) => (prev === activeTeam ? null : prev))}
                      onTapToggle={() => {
                        if (isTapped) {
                          setTappedMemberId(null);
                          setTappedTeam(null);
                        } else {
                          setTappedMemberId(cardKey);
                          setTappedTeam(activeTeam);
                        }
                      }}
                    />
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    )
  );
};

export default TeamSection;

const TeamMemberCard = ({
  member,
  isLight,
  isTapped,
  onHoverStart,
  onHoverEnd,
  onTapToggle,
}: {
  member: MemberDataType;
  isLight: boolean;
  isTapped: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onTapToggle: () => void;
}) => {
  return (
    <div
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHoverStart();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") onHoverEnd();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onTapToggle();
      }}
      className={`pointer-events-auto team-card cursor-target group relative w-[145px] sm:w-[170px] md:w-[195px] h-[230px] sm:h-[265px] md:h-[295px] flex flex-col justify-end items-center overflow-hidden border rounded-sm ${
        isLight
          ? "bg-white border-black/15"
          : "bg-[#030612]/90 border-white/12"
      }`}
      style={{
        boxShadow: "none",
        ...(isTapped ? { borderColor: "var(--accent)" } : {}),
      }}
    >
      {/* Photo: slightly desaturated at rest (saturate 0.85), full color on hover (saturate 1) */}
      <img
        src={member.img || "/MASC.jpeg"}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = "/MASC.jpeg";
        }}
        width={390}
        height={590}
        alt={member.name}
        className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
        loading="lazy"
        decoding="async"
      />

      {/* Gentle gradient underlay for text contrast */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          isLight
            ? "bg-gradient-to-t from-black/80 via-black/20 to-transparent"
            : "bg-gradient-to-t from-black/90 via-black/35 to-transparent"
        }`}
      />

      {/* Card Info Nameplate */}
      <div
        className={`relative z-10 w-full p-2.5 sm:p-3 flex flex-col justify-end backdrop-blur-md border-t transition-colors duration-250 ${
          isLight
            ? "bg-white/95 border-black/10"
            : "bg-black/85 border-white/10"
        }`}
      >
        <div className="flex items-center justify-between gap-1 w-full">
          {/* Person Name in normal text color */}
          <h4
            className={`font-display font-medium tracking-wide truncate text-xs sm:text-[13px] ${
              isLight ? "text-neutral-900" : "text-white"
            }`}
          >
            {member.name}
          </h4>

          {member.linkedin && (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={`${member.name}'s LinkedIn`}
              className={`shrink-0 p-0.5 transition-colors duration-200 ${
                isLight ? "text-neutral-500 hover:text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              <svg className="size-3 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
            </a>
          )}
        </div>

        {/* Role Label */}
        <div className="relative z-10 mt-1 flex items-center">
          <span
            className="team-role-label font-display text-[9px] sm:text-[10px] tracking-wider uppercase truncate transition-colors duration-250 text-neutral-500 dark:text-neutral-400"
          >
            {member.role}
          </span>
        </div>
      </div>
    </div>
  );
};
