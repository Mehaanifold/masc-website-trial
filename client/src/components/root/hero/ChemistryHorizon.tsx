"use client";

import { useReducedMotion } from "motion/react";

/**
 * Minimalist blueprint horizon silhouette for Light Mode HeroSection.
 * Renders subtle chemistry glassware (Erlenmeyer flasks, round-bottom flask,
 * Liebig condenser, burette titration with phenolphthalein endpoint) and
 * fading hexagonal graphene lattice lines behind HeroToast and HeroNotification.
 */
export function ChemistryHorizon({ className = "" }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div
      className={`absolute bottom-0 left-0 right-0 pointer-events-none select-none z-10 ${className}`}
      aria-hidden="true"
    >
      <svg
        className="w-full h-28 sm:h-36 md:h-48 xl:h-56 object-cover object-bottom"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="chemHorizonFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#36566F" stopOpacity="0.06" />
            <stop offset="65%" stopColor="#172538" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#172538" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="chemCrimsonMeniscus" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C62828" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#C62828" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C62828" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="chemGraphiteFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#36566F" stopOpacity="0" />
            <stop offset="55%" stopColor="#36566F" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#172538" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Subtle baseline paper shelf */}
        <path
          d="M0 264 H1440 V280 H0 Z"
          fill="#172538"
          fillOpacity="0.07"
        />
        <line
          x1="0"
          y1="264"
          x2="1440"
          y2="264"
          stroke="#36566F"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />

        {/* Far-left hexagonal graphene lattice fragment */}
        <g stroke="url(#chemGraphiteFade)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="48,214 70,201 92,214 92,240 70,253 48,240" />
          <polygon points="92,214 114,201 136,214 136,240 114,253 92,240" />
          <polygon points="70,175 92,162 114,175 114,201 92,214 70,201" />
          <polygon points="136,214 158,201 180,214 180,240 158,253 136,240" />
          <line x1="26" y1="227" x2="48" y2="214" />
          <line x1="180" y1="214" x2="202" y2="201" />
        </g>

        {/* Left Erlenmeyer flask silhouette + titration meniscus */}
        <g stroke="#36566F" strokeOpacity="0.17" strokeWidth="1.4" strokeLinejoin="round">
          <path
            d="M242 150 H264 M246 150 V184 L212 250 C209 256 213 263 220 263 H286 C293 263 297 256 294 250 L260 184 V150"
            fill="url(#chemHorizonFade)"
          />
          <path
            d="M222 232 Q253 238 284 232 L292 248 C295 254 291 261 285 261 H221 C215 261 211 254 214 248 Z"
            fill="url(#chemCrimsonMeniscus)"
            stroke="none"
          />
          <path
            d="M223 232 Q253 237 283 232"
            stroke="#C62828"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />
          {/* Graduation marks */}
          <line x1="242" y1="216" x2="251" y2="216" />
          <line x1="238" y1="226" x2="249" y2="226" />
        </g>

        {/* Center-left volumetric / round-bottom flask with Liebig condenser line */}
        <g stroke="#36566F" strokeOpacity="0.16" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          {/* Retort stand pole & base */}
          <line x1="365" y1="128" x2="365" y2="263" strokeOpacity="0.14" />
          <line x1="342" y1="263" x2="412" y2="263" strokeOpacity="0.18" />
          <line x1="365" y1="158" x2="394" y2="158" strokeOpacity="0.14" />
          {/* Round-bottom flask */}
          <path
            d="M388 152 H408 M392 152 V186 A34 34 0 1 0 404 186 V152"
            fill="url(#chemHorizonFade)"
          />
          {/* Condenser side-arm */}
          <path d="M404 166 L470 198" strokeOpacity="0.14" />
          <rect
            x="418"
            y="165"
            width="42"
            height="14"
            rx="3"
            transform="rotate(26 418 165)"
            strokeOpacity="0.12"
            fill="#36566F"
            fillOpacity="0.04"
          />
          {/* Crimson boiling ring accent */}
          <path
            d="M370 226 Q398 232 426 226"
            stroke="#C62828"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
        </g>

        {/* Mid-horizon low benzene & chain lattice connecting left to right */}
        <g stroke="#36566F" strokeOpacity="0.11" strokeWidth="1.15" strokeLinecap="round">
          <polygon points="552,232 572,220 592,232 592,254 572,264 552,254" />
          <circle cx="572" cy="242" r="10" strokeDasharray="3 3" strokeOpacity="0.14" />
          <polyline points="592,232 618,244 644,230 670,244 696,230" />
          <polyline points="746,246 774,232 802,246 830,232" />
          <polygon points="830,232 850,220 870,232 870,254 850,264 830,254" />
          <line x1="836" y1="235" x2="850" y2="227" />
          <line x1="864" y1="235" x2="864" y2="251" />
        </g>

        {/* Center-right graduated cylinder + beaker pair */}
        <g stroke="#36566F" strokeOpacity="0.16" strokeWidth="1.35" strokeLinejoin="round">
          {/* Tall graduated cylinder */}
          <path
            d="M994 138 H1014 L1012 146 V256 H1022 V263 H986 V256 H996 V146 Z"
            fill="url(#chemHorizonFade)"
          />
          <line x1="998" y1="168" x2="1006" y2="168" />
          <line x1="998" y1="186" x2="1008" y2="186" />
          <line x1="998" y1="204" x2="1006" y2="204" />
          <line x1="998" y1="222" x2="1008" y2="222" />
          <path
            d="M997 194 Q1004 198 1011 194"
            stroke="#C62828"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />

          {/* Wide beaker */}
          <path
            d="M1044 196 H1106 L1101 203 V257 C1101 261 1098 263 1094 263 H1056 C1052 263 1049 261 1049 257 V203 Z"
            fill="url(#chemHorizonFade)"
          />
          <path
            d="M1050 230 Q1075 235 1100 230 V256 C1100 260 1097 262 1093 262 H1057 C1053 262 1050 260 1050 256 Z"
            fill="url(#chemCrimsonMeniscus)"
            stroke="none"
          />
          <line x1="1055" y1="216" x2="1067" y2="216" />
          <line x1="1055" y1="242" x2="1065" y2="242" />
        </g>

        {/* Right Erlenmeyer flask + animated phenolphthalein burette titration */}
        <g stroke="#36566F" strokeOpacity="0.16" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1186 112 V158 L1190 168 L1194 158 V112" strokeOpacity="0.13" />
          <path
            d="M1178 190 H1202 M1182 190 V212 L1158 253 C1155 258 1159 263 1165 263 H1215 C1221 263 1225 258 1222 253 L1198 212 V190"
            fill="url(#chemHorizonFade)"
          />
          {/* Meniscus solution that blushes subtly rose-crimson at pH 8.2 drop impact */}
          <path
            d="M1166 240 Q1190 245 1214 240 L1221 252 C1224 257 1220 262 1214 262 H1166 C1160 262 1156 257 1159 252 Z"
            fill="#C62828"
            fillOpacity={prefersReducedMotion ? 0.08 : 0.05}
            stroke="none"
          >
            {!prefersReducedMotion && (
              <animate
                attributeName="fill-opacity"
                values="0.04;0.04;0.17;0.08;0.04"
                keyTimes="0;0.34;0.44;0.7;1"
                dur="5.5s"
                repeatCount="indefinite"
              />
            )}
          </path>
          <path
            d="M1167 240 Q1190 245 1213 240"
            stroke="#C62828"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />

          {/* Phenolphthalein drop from burette tip */}
          <circle cx="1190" cy={prefersReducedMotion ? 182 : 172} r="2.2" fill="#C62828" fillOpacity={prefersReducedMotion ? 0.28 : 0} stroke="none">
            {!prefersReducedMotion && (
              <>
                <animate
                  attributeName="cy"
                  values="170;172;240;240"
                  keyTimes="0;0.18;0.35;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="fill-opacity"
                  values="0;0.42;0.5;0;0"
                  keyTimes="0;0.12;0.33;0.37;1"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
              </>
            )}
          </circle>

          {/* Meniscus equivalence ripple on drop impact */}
          {!prefersReducedMotion && (
            <ellipse cx="1190" cy="242" rx="4" ry="1.5" stroke="#C62828" strokeWidth="1" strokeOpacity="0" fill="none">
              <animate
                attributeName="rx"
                values="3;3;18;20"
                keyTimes="0;0.34;0.52;1"
                dur="5.5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="stroke-opacity"
                values="0;0;0.34;0"
                keyTimes="0;0.34;0.42;0.6"
                dur="5.5s"
                repeatCount="indefinite"
              />
            </ellipse>
          )}

          {/* Micro endpoint label */}
          <text
            x="1190"
            y="255"
            textAnchor="middle"
            fill="#C62828"
            fillOpacity="0.26"
            stroke="none"
            fontSize="6.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            letterSpacing="0.06em"
          >
            pH 8.2
          </text>
        </g>

        {/* Far-right hexagonal graphene lattice fragment */}
        <g stroke="url(#chemGraphiteFade)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="1278,214 1300,201 1322,214 1322,240 1300,253 1278,240" />
          <polygon points="1322,214 1344,201 1366,214 1366,240 1344,253 1322,240" />
          <polygon points="1300,175 1322,162 1344,175 1344,201 1322,214 1300,201" />
          <polygon points="1366,214 1388,201 1410,214 1410,240 1388,253 1366,240" />
          <line x1="1256" y1="227" x2="1278" y2="214" />
          <line x1="1410" y1="214" x2="1432" y2="201" />
        </g>
      </svg>
    </div>
  );
}
