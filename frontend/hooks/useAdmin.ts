import { useWriteContract, usePublicClient } from "wagmi";
import { nftContract, marketplaceContract } from "../lib/contracts";
import { Address } from "viem";
import { CardAttributesInput } from "./useCardForgeNFT";

const RARITY_MAP: Record<string, number> = {
  COMMON: 0,
  UNCOMMON: 1,
  RARE: 2,
  EPIC: 3,
  LEGENDARY: 4,
};

export function useAdmin() {
  const publicClient = usePublicClient();
  const { writeContractAsync, isPending, error } = useWriteContract();

  const withdrawNftFees = async () => {
    if (!nftContract) throw new Error("NFT contract not found");
    return writeContractAsync({
      ...nftContract,
      functionName: "withdrawFees",
    });
  };

  const withdrawMarketplaceFees = async () => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "withdrawFees",
    });
  };

  const pauseNft = async () => {
    if (!nftContract) throw new Error("NFT contract not found");
    return writeContractAsync({
      ...nftContract,
      functionName: "pause",
    });
  };

  const unpauseNft = async () => {
    if (!nftContract) throw new Error("NFT contract not found");
    return writeContractAsync({
      ...nftContract,
      functionName: "unpause",
    });
  };

  const pauseMarketplace = async () => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "pause",
    });
  };

  const unpauseMarketplace = async () => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "unpause",
    });
  };

  const mintOfficialCard = async (to: Address, tokenURI: string, attributes: CardAttributesInput) => {
    if (!nftContract) throw new Error("NFT contract not found");
    
    const formattedAttributes = {
      name: attributes.name,
      rarity: RARITY_MAP[attributes.rarity],
      attack: BigInt(attributes.attack),
      defense: BigInt(attributes.defense),
      speed: BigInt(attributes.speed),
      element: attributes.element,
      isOfficialSet: true,
      creator: attributes.creator,
      mintedAt: BigInt(attributes.mintedAt),
    };

    return writeContractAsync({
      ...nftContract,
      functionName: "mintOfficialCard",
      args: [to, tokenURI, formattedAttributes],
    });
  };

  const getNftBalance = async () => {
    if (!publicClient || !nftContract) return BigInt(0);
    return publicClient.getBalance({ address: nftContract.address });
  };

  const getMarketplaceBalance = async () => {
    if (!publicClient || !marketplaceContract) return BigInt(0);
    return publicClient.readContract({
      ...marketplaceContract,
      functionName: "accumulatedFees",
    }) as Promise<bigint>;
  };

  return {
    withdrawNftFees,
    withdrawMarketplaceFees,
    pauseNft,
    unpauseNft,
    pauseMarketplace,
    unpauseMarketplace,
    mintOfficialCard,
    getNftBalance,
    getMarketplaceBalance,
    isLoading: isPending,
    error,
  };
}
