/**
 * Deterministic SVG data-URI avatar generator for agricultural workers.
 * Ensures every worker gets a distinct, cohesive illustrated avatar instead
 * of reusing generic stock human photos across different worker names.
 */

interface AvatarPalette {
  bgStart: string;
  bgEnd: string;
  circle: string;
  shirt: string;
  accent: string;
  ring: string;
}

const AVATAR_PALETTES: AvatarPalette[] = [
  {
    bgStart: "#ecfdf5",
    bgEnd: "#d1fae5",
    circle: "#065f46",
    shirt: "#047857",
    accent: "#34d399",
    ring: "#a7f3d0",
  },
  {
    bgStart: "#fffbeb",
    bgEnd: "#fde68a",
    circle: "#92400e",
    shirt: "#b45309",
    accent: "#fbbf24",
    ring: "#fcd34d",
  },
  {
    bgStart: "#f0fdfa",
    bgEnd: "#ccfbf1",
    circle: "#115e59",
    shirt: "#0f766e",
    accent: "#2dd4bf",
    ring: "#99f6e4",
  },
  {
    bgStart: "#eef2ff",
    bgEnd: "#e0e7ff",
    circle: "#3730a3",
    shirt: "#4338ca",
    accent: "#818cf8",
    ring: "#c7d2fe",
  },
  {
    bgStart: "#fff1f2",
    bgEnd: "#ffe4e6",
    circle: "#9f1239",
    shirt: "#be123c",
    accent: "#fb7185",
    ring: "#fecdd3",
  },
  {
    bgStart: "#f0f9ff",
    bgEnd: "#e0f2fe",
    circle: "#075985",
    shirt: "#0369a1",
    accent: "#38bdf8",
    ring: "#bae6fd",
  },
  {
    bgStart: "#f7fee7",
    bgEnd: "#ecfccb",
    circle: "#3f6212",
    shirt: "#4d7c0f",
    accent: "#a3e635",
    ring: "#d9f99d",
  },
  {
    bgStart: "#faf5ff",
    bgEnd: "#f3e8ff",
    circle: "#6b21a8",
    shirt: "#7e22ce",
    accent: "#c084fc",
    ring: "#e9d5ff",
  },
];

const SKIN_TONES = ["#eab696", "#d99b72", "#c6865c", "#b5744c"];
const HAIR_TONES = ["#1f2937", "#292524", "#3b2f2f", "#1e1b18"];

function hashName(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getInitials(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return "WK";
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return `${cleaned[0][0]}${cleaned[cleaned.length - 1][0]}`.toUpperCase();
}

function buildWorkerAvatarSvg(name: string): string {
  const seed = hashName(name.trim().toLowerCase() || "worker");
  const palette = AVATAR_PALETTES[seed % AVATAR_PALETTES.length];
  const skin = SKIN_TONES[(seed >>> 3) % SKIN_TONES.length];
  const hair = HAIR_TONES[(seed >>> 5) % HAIR_TONES.length];
  const variant = (seed >>> 7) % 3;
  const initials = getInitials(name);

  // Variant 0: sun hat/cap, Variant 1: pulled-back bun/scarf, Variant 2: short hair + collar
  const hairOrHat =
    variant === 0
      ? `<path d="M138 78 C138 59 182 59 182 78 Z" fill="${palette.accent}" />
         <rect x="131" y="75" width="58" height="6" rx="3" fill="${palette.shirt}" />`
      : variant === 1
        ? `<circle cx="160" cy="60" r="10" fill="${hair}" />
           <path d="M137 83 C137 64 183 64 183 83 C176 74 144 74 137 83 Z" fill="${hair}" />`
        : `<path d="M138 82 C138 62 182 62 182 82 C175 73 145 73 138 82 Z" fill="${hair}" />`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <linearGradient id="bg-${seed}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bgStart}" />
      <stop offset="100%" stop-color="${palette.bgEnd}" />
    </linearGradient>
    <clipPath id="clip-${seed}">
      <circle cx="160" cy="100" r="68" />
    </clipPath>
  </defs>
  <rect width="320" height="200" fill="url(#bg-${seed})" />
  <circle cx="62" cy="40" r="24" fill="${palette.ring}" opacity="0.45" />
  <circle cx="268" cy="162" r="32" fill="${palette.ring}" opacity="0.45" />
  <circle cx="160" cy="100" r="74" fill="${palette.ring}" opacity="0.8" />
  <circle cx="160" cy="100" r="68" fill="${palette.circle}" />
  <g clip-path="url(#clip-${seed})">
    <path d="M104 176 C108 138 130 124 160 124 C190 124 212 138 216 176 Z" fill="${palette.shirt}" />
    <path d="M148 122 L160 138 L172 122 Z" fill="${palette.accent}" opacity="0.9" />
    <rect x="150" y="104" width="20" height="24" rx="8" fill="${skin}" />
    <circle cx="160" cy="86" r="22" fill="${skin}" />
    ${hairOrHat}
  </g>
  <circle cx="208" cy="146" r="20" fill="#ffffff" stroke="${palette.circle}" stroke-width="3" />
  <text x="208" y="152" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700" fill="${palette.circle}">${initials}</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Returns the worker's uploaded custom avatar when provided, or generates a
 * unique deterministic SVG avatar based on the worker's name.
 */
export function resolveWorkerAvatar(name = "", explicitAvatar?: string): string {
  if (explicitAvatar && explicitAvatar.trim() && !explicitAvatar.startsWith("/images/features/")) {
    return explicitAvatar.trim();
  }
  return buildWorkerAvatarSvg(name || "Farm Worker");
}
