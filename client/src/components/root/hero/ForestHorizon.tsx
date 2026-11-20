import React from "react";

export const ForestHorizon: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`absolute bottom-0 left-0 right-0 pointer-events-none select-none z-10 ${className}`}>
      {/* Soft atmospheric backlight over tree tips */}
      <div className="absolute -top-16 left-0 right-0 h-24 bg-gradient-to-t from-sky-950/40 via-sky-900/10 to-transparent blur-md" />

      {/* Layered Pine Trees & Mountain Silhouette */}
      <svg
        className="w-full h-28 sm:h-36 md:h-48 xl:h-56 object-cover object-bottom"
        viewBox="0 0 1440 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="forestBackGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a1224" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#020612" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="forestFrontGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050a14" />
            <stop offset="100%" stopColor="#000206" />
          </linearGradient>
        </defs>

        {/* Distant background ridge / mountains */}
        <path
          d="M0 200 C 180 170, 320 220, 520 180 C 720 140, 900 195, 1100 160 C 1280 130, 1380 170, 1440 185 L 1440 280 L 0 280 Z"
          fill="url(#forestBackGradient)"
        />

        {/* Background Pine Trees */}
        <g fill="#070f20" opacity="0.7">
          {/* Tree cluster left */}
          <polygon points="45,150 55,240 35,240" />
          <polygon points="45,160 62,230 28,230" />
          <polygon points="75,135 88,235 62,235" />
          <polygon points="75,145 94,225 56,225" />
          <polygon points="110,148 122,230 98,230" />
          <polygon points="145,130 160,230 130,230" />
          <polygon points="180,155 192,235 168,235" />
          
          {/* Mid trees */}
          <polygon points="410,140 424,240 396,240" />
          <polygon points="445,120 462,240 428,240" />
          <polygon points="480,145 494,240 466,240" />
          <polygon points="515,135 528,240 502,240" />
          <polygon points="690,145 704,240 676,240" />
          <polygon points="725,125 742,240 708,240" />
          <polygon points="760,150 774,240 746,240" />

          {/* Right cluster */}
          <polygon points="1030,135 1045,240 1015,240" />
          <polygon points="1065,115 1082,240 1048,240" />
          <polygon points="1100,140 1114,240 1086,240" />
          <polygon points="1140,128 1156,240 1124,240" />
          <polygon points="1210,142 1225,240 1195,240" />
          <polygon points="1340,130 1356,240 1324,240" />
          <polygon points="1380,145 1395,240 1365,240" />
        </g>

        {/* Foreground Pine Trees - sharp silhouettes matching reference image */}
        <g fill="url(#forestFrontGradient)">
          {/* Dense Left Pine Cluster */}
          <polygon points="15,110 32,280 -2,280" />
          <polygon points="15,125 38,260 -8,260" />
          <polygon points="15,145 44,240 -14,240" />

          <polygon points="52,90 70,280 34,280" />
          <polygon points="52,110 76,260 28,260" />
          <polygon points="52,135 82,240 22,240" />
          <polygon points="52,160 88,220 16,220" />

          <polygon points="90,105 108,280 72,280" />
          <polygon points="90,125 114,260 66,260" />
          <polygon points="90,150 120,240 60,240" />

          <polygon points="135,125 152,280 118,280" />
          <polygon points="135,145 158,260 112,260" />

          <polygon points="175,140 190,280 160,280" />
          <polygon points="215,155 230,280 200,280" />
          <polygon points="260,170 274,280 246,280" />

          {/* Hill & trees center-left */}
          <path d="M280 280 Q 350 185 450 190 Q 560 195 620 280 Z" />
          <polygon points="350,115 368,280 332,280" />
          <polygon points="350,135 374,260 326,260" />
          <polygon points="385,85 405,280 365,280" />
          <polygon points="385,108 412,260 358,260" />
          <polygon points="385,135 418,240 352,240" />
          <polygon points="420,110 438,280 402,280" />
          <polygon points="420,130 444,260 396,260" />
          <polygon points="460,130 476,280 444,280" />

          {/* Center rocky outcrop silhouette */}
          <path d="M600 280 C 650 200, 710 190, 780 215 C 830 230, 870 190, 930 280 Z" />
          <polygon points="730,120 748,280 712,280" />
          <polygon points="730,140 754,260 706,260" />
          <polygon points="765,95 785,280 745,280" />
          <polygon points="765,118 792,260 738,260" />
          <polygon points="765,145 798,240 732,240" />
          <polygon points="800,125 818,280 782,280" />

          {/* Right Pine Cluster */}
          <path d="M920 280 C 1000 170, 1140 180, 1260 210 C 1340 230, 1400 195, 1440 220 L 1440 280 Z" />
          <polygon points="1080,105 1098,280 1062,280" />
          <polygon points="1080,125 1104,260 1056,260" />
          <polygon points="1115,80 1135,280 1095,280" />
          <polygon points="1115,102 1142,260 1088,260" />
          <polygon points="1115,130 1148,240 1082,240" />
          <polygon points="1155,100 1172,280 1138,280" />
          <polygon points="1155,120 1178,260 1132,260" />
          <polygon points="1200,115 1218,280 1182,280" />
          <polygon points="1245,130 1262,280 1228,280" />

          <polygon points="1320,110 1338,280 1302,280" />
          <polygon points="1360,85 1380,280 1340,280" />
          <polygon points="1360,108 1388,260 1332,260" />
          <polygon points="1400,100 1418,280 1382,280" />
          <polygon points="1435,115 1452,280 1418,280" />
        </g>
      </svg>

      {/* Solid black ground base */}
      <div className="w-full h-4 sm:h-6 bg-[#000206]" />
    </div>
  );
};
