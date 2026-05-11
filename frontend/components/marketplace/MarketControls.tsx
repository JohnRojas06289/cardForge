"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { useMarketplace } from "@/hooks/useMarketplace";
import { useCardForgeNFT } from "@/hooks/useCardForgeNFT";
import { nftContract, marketplaceContract } from "@/lib/contracts";
import { useWriteContract, usePublicClient } from "wagmi";
import { parseEther } from "viem";
import { CardWithListing } from "@/types/card";

interface MarketControlsProps {
  card: CardWithListing;
}

export function MarketControls({ card }: MarketControlsProps) {
  const { address } = useAccount();
  const { buyCard, listCard, cancelListing, updatePrice } = useMarketplace();
  const { writeContractAsync: writeNft } = useWriteContract();
  const publicClient = usePublicClient();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listPrice, setListPrice] = useState("");

  if (card.source !== "onchain" && card.source !== "nft") return null;
  if (!card.tokenId) return null;

  const isOwner = address?.toLowerCase() === card.owner?.toLowerCase();
  const isListed = card.listing?.isActive;

  const handleBuy = async () => {
    if (!card.tokenId || !card.listing?.price) return;
    setIsLoading(true);
    setError(null);
    try {
      await buyCard(card.tokenId, card.listing.price);
      // Ideally we would trigger a refresh here, but for now user can reload
    } catch (e: any) {
      setError(e.message || "Failed to buy card");
    } finally {
      setIsLoading(false);
    }
  };

  const handleList = async () => {
    if (!card.tokenId || !listPrice || !nftContract || !marketplaceContract || !publicClient || !address) return;
    setIsLoading(true);
    setError(null);
    try {
      const priceWei = parseEther(listPrice);
      
      // Check approval
      const isApproved = await publicClient.readContract({
        ...nftContract,
        functionName: "isApprovedForAll",
        args: [address, marketplaceContract.address],
      });

      if (!isApproved) {
        await writeNft({
          ...nftContract,
          functionName: "setApprovalForAll",
          args: [marketplaceContract.address, true],
        });
      }

      await listCard(card.tokenId, priceWei);
    } catch (e: any) {
      setError(e.message || "Failed to list card");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!card.tokenId) return;
    setIsLoading(true);
    setError(null);
    try {
      await cancelListing(card.tokenId);
    } catch (e: any) {
      setError(e.message || "Failed to cancel listing");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="surface-panel rounded-3xl p-6 mt-6">
      <h2 className="text-2xl text-white">Acciones de Mercado</h2>
      
      {error && <p className="mt-4 text-sm text-error break-all">{error}</p>}

      <div className="mt-6 flex flex-col gap-4">
        {!isOwner && isListed && (
          <button
            onClick={handleBuy}
            disabled={isLoading}
            className="rounded-full bg-accent-gold px-6 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light disabled:opacity-50"
          >
            {isLoading ? "Procesando..." : `Comprar por ${card.listing?.priceLabel}`}
          </button>
        )}

        {isOwner && !isListed && (
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Precio en ETH"
              value={listPrice}
              onChange={(e) => setListPrice(e.target.value)}
              className="rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-accent-gold/50 flex-1"
            />
            <button
              onClick={handleList}
              disabled={isLoading || !listPrice}
              className="rounded-full bg-accent-gold px-6 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light disabled:opacity-50"
            >
              {isLoading ? "Listando..." : "Vender"}
            </button>
          </div>
        )}

        {isOwner && isListed && (
          <button
            onClick={handleCancel}
            disabled={isLoading}
            className="rounded-full border border-error text-error px-6 py-3 text-sm font-semibold transition hover:bg-error/10 disabled:opacity-50"
          >
            {isLoading ? "Cancelando..." : "Cancelar Venta"}
          </button>
        )}

        {!isOwner && !isListed && (
          <p className="text-sm text-text-secondary">Esta carta no está a la venta.</p>
        )}
      </div>
    </div>
  );
}
