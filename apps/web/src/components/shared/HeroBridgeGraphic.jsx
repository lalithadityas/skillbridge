/**
 * Lightweight, card-free SVG visual illustrating the SkillBridge
 * academia–industry collaboration loop in the #4A5474 / #F8C0A1 palette.
 */
export default function HeroBridgeGraphic() {
  return (
    <div className="relative flex w-full items-center justify-center select-none lg:px-2">
      {/* Subtle radial ambient glow behind the vector */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#4A5474]/14 via-transparent to-[#F8C0A1]/25 blur-2xl"
      />

      <svg
        viewBox="20 18 480 344"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Illustration of SkillBridge connecting academia, students, and industry"
        className="sb-animate-float relative h-auto w-full drop-shadow-xs transition-transform duration-500 hover:scale-[1.015]"
      >
        <defs>
          <linearGradient id="sbBridgeArch" x1="78" y1="260" x2="442" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4A5474" />
            <stop offset="50%" stopColor="#C46238" />
            <stop offset="100%" stopColor="#4A5474" />
          </linearGradient>
          <linearGradient id="sbUpperArc" x1="95" y1="210" x2="425" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8C0A1" />
            <stop offset="50%" stopColor="#4A5474" />
            <stop offset="100%" stopColor="#F8C0A1" />
          </linearGradient>
          <radialGradient id="sbCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F8C0A1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F8C0A1" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer concentric orbit guides */}
        <circle
          cx="260"
          cy="196"
          r="158"
          stroke="#4A5474"
          strokeOpacity="0.14"
          strokeWidth="1.5"
          strokeDasharray="6 7"
        />
        <circle
          cx="260"
          cy="196"
          r="116"
          stroke="#C46238"
          strokeOpacity="0.2"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />

        {/* Soft central halo */}
        <circle cx="260" cy="156" r="88" fill="url(#sbCoreGlow)" />

        {/* Feedback return arc (Industry -> Academia insights) */}
        <path
          d="M 412 252 C 362 328, 158 328, 108 252"
          stroke="#4A5474"
          strokeOpacity="0.34"
          strokeWidth="2"
          strokeDasharray="6 5"
          strokeLinecap="round"
          className="sb-animate-dash"
        />
        <polygon points="103,246 116,251 108,261" fill="#4A5474" fillOpacity="0.55" />

        {/* Lower bridge baseline arc */}
        <path
          d="M 88 242 Q 260 158 432 242"
          stroke="url(#sbBridgeArch)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Upper bridge span connecting nodes to SkillBridge apex */}
        <path
          d="M 88 242 Q 168 124 260 116 Q 352 124 432 242"
          stroke="url(#sbUpperArc)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Supporting truss rays */}
        <line x1="88" y1="242" x2="188" y2="152" stroke="#4A5474" strokeOpacity="0.3" strokeWidth="2" />
        <line x1="432" y1="242" x2="332" y2="152" stroke="#4A5474" strokeOpacity="0.3" strokeWidth="2" />
        <line x1="260" y1="154" x2="260" y2="196" stroke="#C46238" strokeOpacity="0.35" strokeWidth="2" />

        {/* Skill node dots along the bridge */}
        <circle cx="176" cy="162" r="12" fill="#4A5474" className="sb-animate-pulse" />
        <circle cx="176" cy="162" r="7" fill="#FFFFFF" stroke="#4A5474" strokeWidth="3" />
        <circle cx="344" cy="162" r="12" fill="#C46238" className="sb-animate-pulse" />
        <circle cx="344" cy="162" r="7" fill="#FFFFFF" stroke="#C46238" strokeWidth="3" />
        <circle cx="260" cy="196" r="6" fill="#F8C0A1" stroke="#4A5474" strokeWidth="2.5" />

        {/* Center Apex Hub: Graduation Cap + Growth Arrow */}
        <g transform="translate(260, 114)">
          <circle cx="0" cy="0" r="44" fill="#FFFFFF" stroke="#E8C2AC" strokeWidth="2" />
          <circle cx="0" cy="0" r="36" fill="#4A5474" />
          {/* Mortarboard */}
          <polygon points="0,-20 24,-9 0,2 -24,-9" fill="#F8C0A1" />
          <path d="M -14 -3 V 9 C -14 14 14 14 14 9 V -3" fill="#F8C0A1" fillOpacity="0.88" />
          {/* Upward growth arrow */}
          <path
            d="M -11 10 L -3 2 L 3 6 L 13 -5"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="6,-6 14,-6 14,2"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Left Node: Academia (Colleges & Students) */}
        <g transform="translate(88, 242)">
          <circle cx="0" cy="0" r="34" fill="#FFFFFF" stroke="#4A5474" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="26" fill="#ECEEF5" />
          {/* Campus / Book icon */}
          <path
            d="M -11 6 V -6 L 0 -11 L 11 -6 V 6 M -11 0 H 11 M -6 6 V -2 M 6 6 V -2"
            stroke="#4A5474"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="0"
            y="54"
            textAnchor="middle"
            fill="#1E2638"
            fontSize="13"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            Academia
          </text>
          <text
            x="0"
            y="70"
            textAnchor="middle"
            fill="#4E596E"
            fontSize="11"
            fontWeight="500"
            fontFamily="Inter, sans-serif"
          >
            Students &amp; Colleges
          </text>
        </g>

        {/* Right Node: Industry (Companies & Roles) */}
        <g transform="translate(432, 242)">
          <circle cx="0" cy="0" r="34" fill="#FFFFFF" stroke="#C46238" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="26" fill="#FDECE3" />
          {/* Briefcase icon */}
          <rect
            x="-11"
            y="-6"
            width="22"
            height="15"
            rx="3"
            stroke="#C46238"
            strokeWidth="2.2"
          />
          <path
            d="M -5 -6 V -10 H 5 V -6"
            stroke="#C46238"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="0"
            y="54"
            textAnchor="middle"
            fill="#1E2638"
            fontSize="13"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            Industry
          </text>
          <text
            x="0"
            y="70"
            textAnchor="middle"
            fill="#4E596E"
            fontSize="11"
            fontWeight="500"
            fontFamily="Inter, sans-serif"
          >
            Hiring &amp; Opportunities
          </text>
        </g>

        {/* Lightweight floating pill tags (SVG native, no boxed cards) */}
        <g transform="translate(260, 44)">
          <rect x="-64" y="-13" width="128" height="26" rx="13" fill="#FFFFFF" stroke="#EBAE8C" strokeWidth="1.2" />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#C46238"
            fontSize="11"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            Skill Coverage Match
          </text>
        </g>

        <g transform="translate(260, 326)">
          <rect x="-74" y="-13" width="148" height="26" rx="13" fill="#FFFFFF" stroke="#D7DCE8" strokeWidth="1.2" />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#4A5474"
            fontSize="11"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            Closed-Loop Gap Insights
          </text>
        </g>
      </svg>
    </div>
  );
}
