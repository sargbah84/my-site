import React from 'react';

// Placeholder artwork for project cards, drawn as SVG so no image assets are
// needed yet. The layout varies by category and the accent shifts with the
// project id, so the grid reads as distinct screens rather than one repeated
// tile. Swap these for real screenshots when they exist.

const ACCENTS = ['#003ECB', '#2F6BFF', '#00A3FF', '#5A32C8', '#1B44A8'];

const Browser = ({ accent }) => (
  <>
    <rect x="0" y="0" width="200" height="150" rx="8" fill="#FFFFFF" />
    <rect x="0" y="0" width="200" height="18" rx="8" fill="#EEF1FB" />
    <rect x="0" y="12" width="200" height="6" fill="#EEF1FB" />
    <circle cx="12" cy="9" r="2.5" fill="#FF5F57" />
    <circle cx="21" cy="9" r="2.5" fill="#FEBC2E" />
    <circle cx="30" cy="9" r="2.5" fill="#28C840" />
    <rect x="12" y="28" width="76" height="34" rx="4" fill={accent} />
    <rect x="12" y="68" width="60" height="5" rx="2.5" fill="#D8DEF0" />
    <rect x="12" y="79" width="44" height="5" rx="2.5" fill="#E6EAF6" />
    <rect x="100" y="28" width="88" height="56" rx="4" fill="#F2F5FD" />
    <rect x="12" y="96" width="176" height="1.5" fill="#EDF0F8" />
    <rect x="12" y="106" width="52" height="30" rx="4" fill="#F2F5FD" />
    <rect x="74" y="106" width="52" height="30" rx="4" fill="#F2F5FD" />
    <rect x="136" y="106" width="52" height="30" rx="4" fill={accent} opacity="0.18" />
  </>
);

const Mobile = ({ accent }) => (
  <>
    <rect x="0" y="0" width="200" height="150" rx="8" fill="#F2F5FD" />
    <rect x="58" y="14" width="84" height="122" rx="12" fill="#FFFFFF" />
    <rect x="86" y="20" width="28" height="3" rx="1.5" fill="#D8DEF0" />
    <rect x="66" y="32" width="68" height="34" rx="5" fill={accent} />
    <rect x="66" y="72" width="44" height="4" rx="2" fill="#D8DEF0" />
    <rect x="66" y="82" width="60" height="4" rx="2" fill="#E6EAF6" />
    <rect x="66" y="94" width="32" height="20" rx="4" fill="#F2F5FD" />
    <rect x="102" y="94" width="32" height="20" rx="4" fill="#F2F5FD" />
    <rect x="66" y="122" width="68" height="6" rx="3" fill={accent} opacity="0.25" />
  </>
);

const Design = ({ accent }) => (
  <>
    <rect x="0" y="0" width="200" height="150" rx="8" fill="#FFFFFF" />
    <circle cx="52" cy="52" r="30" fill={accent} opacity="0.9" />
    <circle cx="96" cy="52" r="30" fill={accent} opacity="0.35" />
    <rect x="20" y="98" width="72" height="7" rx="3.5" fill="#D8DEF0" />
    <rect x="20" y="113" width="48" height="7" rx="3.5" fill="#E6EAF6" />
    <rect x="140" y="24" width="40" height="40" rx="8" fill="#F2F5FD" />
    <rect x="140" y="72" width="40" height="12" rx="6" fill={accent} opacity="0.2" />
  </>
);

// Dashboard-style artwork for SaaS products: a sidebar and a bar chart on a
// gradient in the product's brand colour.
const Dashboard = ({ accent, title }) => (
  <>
    <defs>
      <linearGradient id={`g-${accent.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={accent} />
        <stop offset="1" stopColor={accent} stopOpacity="0.72" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="200" height="150" fill={`url(#g-${accent.slice(1)})`} />
    <rect x="14" y="16" width="30" height="118" rx="6" fill="#FFFFFF" opacity="0.18" />
    {[26, 36, 46, 56].map((y) => (
      <rect key={y} x="20" y={y} width="18" height="4" rx="2" fill="#FFFFFF" opacity="0.6" />
    ))}
    <rect x="52" y="16" width="134" height="118" rx="8" fill="#FFFFFF" />
    <text x="62" y="34" fontSize="10" fontWeight="700" fill={accent} fontFamily="Poppins, sans-serif">
      {title}
    </text>
    <g className="thumb-bars">
      {[40, 65, 50, 80, 60, 90].map((h, i) => (
        <rect
          key={i}
          x={62 + i * 19.5}
          y={124 - h * 0.78}
          width="15"
          height={h * 0.78}
          rx="2"
          fill={accent}
          opacity={i % 2 ? 0.35 : 1}
        />
      ))}
    </g>
  </>
);

const LAYOUTS = { web: Browser, mobile: Mobile, design: Design, saas: Dashboard };

const ProjectThumb = ({ category = 'web', id = 0, title = '', color, dashboard = false, fit = 'slice' }) => {
  const Layout = dashboard ? Dashboard : LAYOUTS[category] || Browser;
  const accent = color || ACCENTS[id % ACCENTS.length];

  return (
    <svg
      className="project-thumb"
      viewBox="0 0 200 150"
      preserveAspectRatio={`xMidYMid ${fit}`}
      role="img"
      aria-label={title ? `${title} preview` : 'Project preview'}
    >
      <Layout accent={accent} title={title} />
    </svg>
  );
};

export default ProjectThumb;
