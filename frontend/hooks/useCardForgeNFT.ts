import { useWriteContract, usePublicClient } from "wagmi";
import { nftContract } from "../lib/contracts";
import { Address } from "viem";

export type RarityString = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";

export interface CardAttributesInput {
  name: string;
  rarity: RarityString;
  attack: number;
  defense: number;
  speed: number;
  element: string;
  isOfficialSet: boolean;
  creator: Address;
  mintedAt: number;
}

const RARITY_MAP: Record<RarityString, number> = {
  COMMON: 0,
  UNCOMMON: 1,
  RARE: 2,
  EPIC: 3,
  LEGENDARY: 4,
};

export function useCardForgeNFT() {
  const publicClient = usePublicClient();
  const { writeContractAsync, isPending, error } = useWriteContract();

  const mintUserCard = async (tokenURI: string, attributes: CardAttributesInput, value: bigint) => {
    if (!nftContract) throw new Error("NFT contract not found");
    
    const formattedAttributes = {
      name: attributes.name,
      rarity: RARITY_MAP[attributes.rarity],
      attack: BigInt(attributes.attack),
      defense: BigInt(attributes.defense),
      speed: BigInt(attributes.speed),
      element: attributes.element,
      isOfficialSet: attributes.isOfficialSet,
      creator: attributes.creator,
      mintedAt: BigInt(attributes.mintedAt),
    };

    return writeContractAsync({
      ...nftContract,
      functionName: "mintUserCard",
      args: [tokenURI, formattedAttributes],
      value,
    });
  };

  const getCardAttributes = async (tokenId: bigint) => {
    if (!publicClient || !nftContract) throw new Error("Client or contract not found");
    const result = await publicClient.readContract({
      ...nftContract,
      functionName: "getCardAttributes",
      args: [tokenId],
    }) as any;
    return result;
  };

  const getTokenURI = async (tokenId: bigint) => {
    if (!publicClient || !nftContract) throw new Error("Client or contract not found");
    const result = await publicClient.readContract({
      ...nftContract,
      functionName: "tokenURI",
      args: [tokenId],
    }) as string;
    return result;
  };

  const getOwnerOf = async (tokenId: bigint) => {
    if (!publicClient || !nftContract) throw new Error("Client or contract not found");
    const result = await publicClient.readContract({
      ...nftContract,
      functionName: "ownerOf",
      args: [tokenId],
    }) as Address;
    return result;
  };

  const getCardsByOwner = async (owner: Address) => {
    if (!publicClient || !nftContract) throw new Error("Client or contract not found");
    return publicClient.readContract({
      ...nftContract,
      functionName: "getCardsByOwner",
      args: [owner],
    }) as Promise<readonly bigint[]>;
  };

  const totalSupply = async () => {
    if (!publicClient || !nftContract) throw new Error("Client or contract not found");
    return publicClient.readContract({
      ...nftContract,
      functionName: "getTotalSupply",
    }) as Promise<bigint>;
  };

  const mintFee = async () => {
    if (!publicClient || !nftContract) throw new Error("Client or contract not found");
    return publicClient.readContract({
      ...nftContract,
      functionName: "mintFee",
    }) as Promise<bigint>;
  };

  return {
    mintUserCard,
    getCardAttributes,
    getTokenURI,
    getOwnerOf,
    getCardsByOwner,
    totalSupply,
    mintFee,
    isLoading: isPending,
    error,
  };
}
