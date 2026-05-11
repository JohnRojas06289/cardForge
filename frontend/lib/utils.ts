import { formatEther, parseEther } from "viem";
import type { CardWithListing, DraftListingRecord } from "@/types/card";

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatAddress(address?: string) {
  if (!address) return "Sin wallet";
  if (address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatEth(value?: bigint) {
  if (value === undefined) return "--";
  const formatted = Number(formatEther(value));
  return `${formatted.toLocaleString("en-US", {
    maximumFractionDigits: 4,
    minimumFractionDigits: formatted >= 1 ? 2 : 3,
  })} ETH`;
}

export function formatUsd(value?: number) {
  if (value === undefined || Number.isNaN(value)) return "--";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function percentage(value: number) {
  return `${Math.max(0, Math.min(100, value))}%`;
}

export function clampStat(value: number) {
  return Math.max(1, Math.min(100, Math.round(value)));
}

export function slugFromId(id: string) {
  return encodeURIComponent(id);
}

export function draftRecordToCard(record: DraftListingRecord): CardWithListing {
  const listedAt = BigInt(record.createdAt);
  const price = parseEther(record.priceEth || "0");

  return {
    id: record.id,
    source: "draft",
    metadata: {
      name: record.title,
      description: record.description,
      image: record.image,
      attributes: [
        { trait_type: "Condition", value: record.condition },
        { trait_type: "Source", value: "Community Upload" },
      ],
    },
    attributes: {
      name: record.title,
      rarity: record.rarity,
      attack: record.attack,
      defense: record.defense,
      speed: record.speed,
      element: record.element,
      isOfficialSet: false,
      creator: "0x0000000000000000000000000000000000000000",
      mintedAt: Math.floor(record.createdAt / 1000),
    },
    listing: {
      id: `${record.id}-listing`,
      price,
      priceLabel: formatEth(price),
      isActive: true,
      listedAt,
      mode: "draft",
    },
    collection: {
      game: "CardForge Community",
      setName: record.condition,
      attackText: "Draft local listo para subir a IPFS y mintear como NFT.",
      externalId: record.id,
    },
  };
}
