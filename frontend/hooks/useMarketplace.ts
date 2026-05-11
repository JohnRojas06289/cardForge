import { useWriteContract, usePublicClient } from "wagmi";
import { marketplaceContract } from "../lib/contracts";
import { Address } from "viem";

export interface Listing {
  tokenId: bigint;
  seller: Address;
  price: bigint;
  isActive: boolean;
  listedAt: bigint;
}

export function useMarketplace() {
  const publicClient = usePublicClient();
  const { writeContractAsync, isPending, error } = useWriteContract();

  const listCard = async (tokenId: bigint, priceInWei: bigint) => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "listCard",
      args: [tokenId, priceInWei],
    });
  };

  const buyCard = async (tokenId: bigint, priceInWei: bigint) => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "buyCard",
      args: [tokenId],
      value: priceInWei,
    });
  };

  const cancelListing = async (tokenId: bigint) => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "cancelListing",
      args: [tokenId],
    });
  };

  const updatePrice = async (tokenId: bigint, newPriceInWei: bigint) => {
    if (!marketplaceContract) throw new Error("Marketplace contract not found");
    return writeContractAsync({
      ...marketplaceContract,
      functionName: "updatePrice",
      args: [tokenId, newPriceInWei],
    });
  };

  const getListing = async (tokenId: bigint): Promise<Listing> => {
    if (!publicClient || !marketplaceContract) throw new Error("Client or contract not found");
    const result = await publicClient.readContract({
      ...marketplaceContract,
      functionName: "getListing",
      args: [tokenId],
    }) as any;
    
    return {
      tokenId: result.tokenId,
      seller: result.seller,
      price: result.price,
      isActive: result.isActive,
      listedAt: result.listedAt,
    };
  };

  const activeListings = async () => {
    if (!publicClient || !marketplaceContract) throw new Error("Client or contract not found");
    return publicClient.readContract({
      ...marketplaceContract,
      functionName: "getActiveListings",
    }) as Promise<readonly bigint[]>;
  };

  const marketplaceFee = async () => {
    if (!publicClient || !marketplaceContract) throw new Error("Client or contract not found");
    return publicClient.readContract({
      ...marketplaceContract,
      functionName: "marketplaceFee",
    }) as Promise<bigint>;
  };

  return {
    listCard,
    buyCard,
    cancelListing,
    updatePrice,
    getListing,
    activeListings,
    marketplaceFee,
    isLoading: isPending,
    error,
  };
}
