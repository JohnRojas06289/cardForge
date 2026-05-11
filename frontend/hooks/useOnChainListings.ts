import { useState, useEffect, useCallback } from "react";
import { formatEther } from "viem";
import { useCardForgeNFT } from "./useCardForgeNFT";
import { useMarketplace } from "./useMarketplace";
import { CardWithListing, CardMetadata, Rarity } from "../types/card";
import { RARITIES } from "@/constants/rarities";

export function useOnChainListings() {
  const [cards, setCards] = useState<CardWithListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { activeListings, getListing } = useMarketplace();
  const { getCardAttributes, getTokenURI, getOwnerOf } = useCardForgeNFT();

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const tokenIds = await activeListings();
      const loadedCards: CardWithListing[] = [];

      for (const id of tokenIds) {
        try {
          const listing = await getListing(id);
          const attributes = await getCardAttributes(id);
          const tokenURI = await getTokenURI(id);
          const owner = await getOwnerOf(id);

          // Fetch metadata from IPFS
          // Format ipfs:// to https://gateway.pinata.cloud/ipfs/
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
            continue; // skip if metadata is broken
          }

          const rarityMap = RARITIES as readonly string[];
          const rarityString = rarityMap[attributes.rarity] as Rarity;

          loadedCards.push({
            id: id.toString(),
            source: "onchain",
            tokenId: id,
            metadata,
            owner,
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
            },
            listing: {
              id: id.toString(),
              seller: listing.seller,
              price: listing.price,
              priceLabel: `${formatEther(listing.price)} ETH`,
              isActive: listing.isActive,
              listedAt: listing.listedAt,
              mode: "onchain",
            }
          });
        } catch (innerError) {
          console.error(`Failed to load card data for token ${id}`, innerError);
        }
      }

      setCards(loadedCards);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Error loading listings");
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // removed unstable hook functions

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return { cards, isLoading, error, refetch: fetchListings };
}
