export type Address = `0x${string}`;

export type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";
export type Element = "Fire" | "Water" | "Earth" | "Air" | "Shadow" | "Light";
export type CardSource = "external" | "draft" | "nft" | "onchain";
export type ListingMode = "reference" | "draft" | "onchain";

export interface CardMetadata {
  name: string;
  description: string;
  image: string;
  attributes: {
    trait_type: string;
    value: string | number;
  }[];
}

export interface CardAttributes {
  name: string;
  rarity: Rarity;
  attack: number;
  defense: number;
  speed: number;
  element: Element;
  isOfficialSet: boolean;
  creator: Address;
  mintedAt: number;
}

export interface Listing {
  id: string;
  seller?: Address | string;
  price?: bigint;
  priceLabel: string;
  isActive: boolean;
  listedAt?: bigint;
  mode: ListingMode;
  sourceUrl?: string;
  priceUsd?: number;
}

export interface CardCollectionInfo {
  game?: string;
  setName?: string;
  setSeries?: string;
  number?: string;
  artist?: string;
  hp?: string;
  types?: string[];
  attackName?: string;
  attackText?: string;
  weakness?: string;
  externalId?: string;
}

export interface CardWithListing {
  id: string;
  source: CardSource;
  tokenId?: bigint;
  metadata: CardMetadata;
  attributes: CardAttributes;
  owner?: Address;
  listing?: Listing;
  collection?: CardCollectionInfo;
}

export interface DraftListingRecord {
  id: string;
  title: string;
  description: string;
  image: string;
  priceEth: string;
  rarity: Rarity;
  element: Element;
  attack: number;
  defense: number;
  speed: number;
  condition: string;
  createdAt: number;
}
