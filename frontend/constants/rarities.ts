import type { Element, Rarity } from "@/types/card";

export const RARITIES: readonly Rarity[] = [
  "COMMON",
  "UNCOMMON",
  "RARE",
  "EPIC",
  "LEGENDARY",
] as const;

export const ELEMENTS: readonly Element[] = [
  "Fire",
  "Water",
  "Earth",
  "Air",
  "Shadow",
  "Light",
] as const;

export const RARITY_INDEX: Record<Rarity, number> = {
  COMMON: 0,
  UNCOMMON: 1,
  RARE: 2,
  EPIC: 3,
  LEGENDARY: 4,
};

export const RARITY_STYLES: Record<
  Rarity,
  {
    badge: string;
    glow: string;
    accent: string;
    frame: string;
  }
> = {
  COMMON: {
    badge: "bg-slate-500/15 text-slate-300 border-slate-400/25",
    glow: "rarity-glow-common",
    accent: "from-slate-400/25 to-slate-200/10",
    frame: "border-slate-500/30",
  },
  UNCOMMON: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
    glow: "rarity-glow-uncommon",
    accent: "from-emerald-400/25 to-emerald-200/10",
    frame: "border-emerald-500/35",
  },
  RARE: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-400/25",
    glow: "rarity-glow-rare",
    accent: "from-sky-400/25 to-indigo-200/10",
    frame: "border-sky-500/35",
  },
  EPIC: {
    badge: "bg-violet-500/15 text-violet-200 border-violet-400/25",
    glow: "rarity-glow-epic",
    accent: "from-violet-400/30 to-fuchsia-300/10",
    frame: "border-violet-500/35",
  },
  LEGENDARY: {
    badge: "bg-amber-500/15 text-amber-200 border-amber-300/30",
    glow: "rarity-glow-legendary",
    accent: "from-amber-300/30 to-yellow-100/10",
    frame: "border-amber-400/45",
  },
};

export const ELEMENT_STYLES: Record<Element, { icon: string; tint: string }> = {
  Fire: { icon: "🔥", tint: "text-orange-300" },
  Water: { icon: "💧", tint: "text-sky-300" },
  Earth: { icon: "🪨", tint: "text-lime-300" },
  Air: { icon: "🌪️", tint: "text-cyan-200" },
  Shadow: { icon: "🌑", tint: "text-violet-200" },
  Light: { icon: "✨", tint: "text-amber-200" },
};
