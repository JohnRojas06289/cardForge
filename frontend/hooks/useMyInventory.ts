import { useState, useEffect, useCallback } from "react";
import { useAccount } from "wagmi";
import { useCardForgeNFT } from "./useCardForgeNFT";
import { CardWithListing, CardMetadata, Rarity } from "../types/card";
import { RARITIES } from "@/constants/rarities";

export function useMyInventory() {
  const { address } = useAccount();
  const [cards, setCards] = useState<CardWithListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getCardsByOwner, getCardAttributes, getTokenURI } = useCardForgeNFT();

  const fetchInventory = useCallback(async () => {
    if (!address) {
      setCards([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const tokenIds = await getCardsByOwner(address);
      const loadedCards: CardWithListing[] = [];

      for (const id of tokenIds) {
        try {
          const attributes = await getCardAttributes(id);
          const tokenURI = await getTokenURI(id);

          // Fetch metadata from IPFS
          const gatewayUrl = tokenURI.startsWith("ipfs://") 
            ? tokenURI.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")
            : tokenURI;
            
          let metadata: CardMetadata;
          try {
            const res = await fetch(gatewayUrl);
            metadata = await res.json();
            
            if (metadata.image.startsWith("ipfs://")) {
              metadata.image = metadata.image.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
            }
          } catch (e) {
            console.error(`Failed to fetch metadata for token ${id}`, e);
            continue;
          }

          const rarityMap = RARITIES as readonly string[];
          const rarityString = rarityMap[attributes.rarity] as Rarity;

          loadedCards.push({
            id: id.toString(),
            source: "nft",
            tokenId: id,
            metadata,
            owner: address,
            attributes: {
              name: attributes.name,
              rarity: rarityString,
              attack: Number(attributes.attack),
              defense: Number(attributes.defense),
              speed: Number(attributes.speed),
              element: attributes.element as any,
              isOfficialSet: attributes.isOfficialSet,
              creator: attributes.creator,
              mintedAt: Number(attributes.mintedAt),
            }
          });
        } catch (innerError) {
          console.error(`Failed to load card data for token ${id}`, innerError);
        }
      }

      setCards(loadedCards);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Error loading inventory");
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return { cards, isLoading, error, refetch: fetchInventory };
}
