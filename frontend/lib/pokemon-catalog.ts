import { clampStat, formatUsd } from "@/lib/utils";
import type { CardWithListing, Element, Rarity } from "@/types/card";

const FEATURED_NAMES = [
  "Pikachu",
  "Charizard",
  "Lucario",
  "Mewtwo",
  "Gengar",
  "Greninja",
  "Gardevoir",
  "Dragonite",
  "Blastoise",
  "Venusaur",
] as const;

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

interface PokemonTcgPriceVariant {
  low?: number;
  mid?: number;
  high?: number;
  market?: number;
}

interface PokemonTcgCard {
  id: string;
  name: string;
  hp?: string;
  types?: string[];
  artist?: string;
  rarity?: string;
  number?: string;
  images?: { small?: string; large?: string };
  attacks?: Array<{ name?: string; text?: string; damage?: string }>;
  weaknesses?: Array<{ type?: string; value?: string }>;
  set?: { id?: string; name?: string; series?: string };
  tcgplayer?: {
    url?: string;
    prices?: Record<string, PokemonTcgPriceVariant | undefined>;
  };
}

function rarityFromPokemon(value?: string): Rarity {
  const normalized = value?.toLowerCase() ?? "";
  if (
    normalized.includes("hyper") ||
    normalized.includes("secret") ||
    normalized.includes("alt art") ||
    normalized.includes("crown")
  ) {
    return "LEGENDARY";
  }
  if (
    normalized.includes("illustration") ||
    normalized.includes("ultra") ||
    normalized.includes("vmax") ||
    normalized.includes("vstar") ||
    normalized.includes("gx") ||
    normalized.includes("ex")
  ) {
    return "EPIC";
  }
  if (normalized.includes("rare")) return "RARE";
  if (normalized.includes("uncommon")) return "UNCOMMON";
  return "COMMON";
}

function elementFromPokemon(type?: string): Element {
  switch ((type ?? "").toLowerCase()) {
    case "fire":
      return "Fire";
    case "water":
      return "Water";
    case "grass":
      return "Earth";
    case "darkness":
      return "Shadow";
    case "lightning":
    case "psychic":
    case "fairy":
      return "Light";
    default:
      return "Air";
  }
}

function damageToAttack(value?: string) {
  const parsed = Number.parseInt((value ?? "0").replace(/\D/g, ""), 10);
  return clampStat(Number.isNaN(parsed) ? 48 : parsed);
}

function hpToDefense(value?: string) {
  const parsed = Number.parseInt(value ?? "0", 10);
  return clampStat(Number.isNaN(parsed) ? 60 : parsed / 2);
}

function retreatToSpeed(card: PokemonTcgCard) {
  const text = card.attacks?.[0]?.text?.toLowerCase() ?? "";
  const hasQuick = ["draw", "switch", "search", "discard"].some((word) => text.includes(word));
  const weak = card.weaknesses?.length ?? 0;
  return clampStat(hasQuick ? 78 - weak * 5 : 58 - weak * 3);
}

function getMarketPrice(card: PokemonTcgCard) {
  const prices = Object.values(card.tcgplayer?.prices ?? {})
    .map((variant) => variant?.market)
    .filter((value): value is number => typeof value === "number" && !Number.isNaN(value));

  if (!prices.length) return undefined;
  return prices.sort((a, b) => b - a)[0];
}

function buildDescription(card: PokemonTcgCard) {
  const attack = card.attacks?.[0];
  const setName = card.set?.name ? `from ${card.set.name}` : "from the Pokémon TCG";
  if (attack?.text) {
    return `${attack.name ?? "Signature attack"}: ${attack.text}`;
  }
  return `${card.name} ${setName}, illustrated by ${card.artist ?? "an official artist"}.`;
}

export function featuredPokemonQuery(limit = 8) {
  return new URLSearchParams({
    q: `(${FEATURED_NAMES.map((name) => `name:\"${name}\"`).join(" OR ")}) supertype:Pokémon`,
    pageSize: String(limit * 2),
    orderBy: "-set.releaseDate",
    select: [
      "id",
      "name",
      "hp",
      "types",
      "artist",
      "rarity",
      "number",
      "images",
      "attacks",
      "weaknesses",
      "set",
      "tcgplayer",
    ].join(","),
  });
}

export function normalizePokemonCard(card: PokemonTcgCard): CardWithListing {
  const marketPrice = getMarketPrice(card);
  const primaryType = card.types?.[0];
  const attack = card.attacks?.[0];

  return {
    id: card.id,
    source: "external",
    metadata: {
      name: card.name,
      description: buildDescription(card),
      image: card.images?.large ?? card.images?.small ?? "",
      attributes: [
        { trait_type: "Game", value: "Pokémon TCG" },
        { trait_type: "Set", value: card.set?.name ?? "Unknown" },
        { trait_type: "Artist", value: card.artist ?? "Unknown" },
      ],
    },
    attributes: {
      name: card.name,
      rarity: rarityFromPokemon(card.rarity),
      attack: damageToAttack(attack?.damage),
      defense: hpToDefense(card.hp),
      speed: retreatToSpeed(card),
      element: elementFromPokemon(primaryType),
      isOfficialSet: true,
      creator: ZERO_ADDRESS,
      mintedAt: 0,
    },
    listing: {
      id: `${card.id}-reference`,
      isActive: true,
      priceLabel: marketPrice ? formatUsd(marketPrice) : "Market data unavailable",
      mode: "reference",
      sourceUrl: card.tcgplayer?.url,
      priceUsd: marketPrice,
    },
    collection: {
      game: "Pokémon TCG",
      setName: card.set?.name,
      setSeries: card.set?.series,
      number: card.number,
      artist: card.artist,
      hp: card.hp,
      types: card.types,
      attackName: attack?.name,
      attackText: attack?.text,
      weakness: card.weaknesses?.[0]?.type,
      externalId: card.id,
    },
  };
}
