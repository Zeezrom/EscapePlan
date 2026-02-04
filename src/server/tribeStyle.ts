export const TRIBE_STYLE_KEYS = [
  "steel_blue",
  "rust_amber",
  "neon_green",
  "violet_signal",
  "scarlet_dusk",
] as const;

export type TribeStyleKey = (typeof TRIBE_STYLE_KEYS)[number];

export type TribeThemeVars = {
  accent: string;
  accentStrong: string;
  accentText: string;
  accentRgb: string; // "r g b"
  emberRgb: string; // "r g b"
};

const THEMES: Record<TribeStyleKey, TribeThemeVars> = {
  steel_blue: {
    accent: "#2563eb",
    accentStrong: "#1d4ed8",
    accentText: "#93c5fd",
    accentRgb: "37 99 235",
    emberRgb: "234 88 12",
  },
  rust_amber: {
    accent: "#f59e0b",
    accentStrong: "#d97706",
    accentText: "#fcd34d",
    accentRgb: "245 158 11",
    emberRgb: "239 68 68",
  },
  neon_green: {
    accent: "#22c55e",
    accentStrong: "#16a34a",
    accentText: "#86efac",
    accentRgb: "34 197 94",
    emberRgb: "234 88 12",
  },
  violet_signal: {
    accent: "#a855f7",
    accentStrong: "#9333ea",
    accentText: "#d8b4fe",
    accentRgb: "168 85 247",
    emberRgb: "244 63 94",
  },
  scarlet_dusk: {
    accent: "#ef4444",
    accentStrong: "#dc2626",
    accentText: "#fecaca",
    accentRgb: "239 68 68",
    emberRgb: "245 158 11",
  },
};

export function getTribeThemeVars(styleKey: TribeStyleKey | null | undefined): TribeThemeVars {
  return styleKey ? THEMES[styleKey] : THEMES.steel_blue;
}

export function labelForStyleKey(key: TribeStyleKey) {
  switch (key) {
    case "steel_blue":
      return "Steel / Blue";
    case "rust_amber":
      return "Rust / Amber";
    case "neon_green":
      return "Neon / Green";
    case "violet_signal":
      return "Violet / Signal";
    case "scarlet_dusk":
      return "Scarlet / Dusk";
  }
}

