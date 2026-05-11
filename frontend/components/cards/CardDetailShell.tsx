"use client";

import { useEffect, useState } from "react";
import { CardDetail } from "@/components/cards/CardDetail";
import { draftRecordToCard } from "@/lib/utils";
import type { CardWithListing, DraftListingRecord, Rarity, CardMetadata } from "@/types/card";
import { useCardForgeNFT } from "@/hooks/useCardForgeNFT";
import { useMarketplace } from "@/hooks/useMarketplace";
import { RARITIES } from "@/constants/rarities";
import { formatEther } from "viem";

interface CardDetailShellProps {
  id: string;
}

export function CardDetailShell({ id }: CardDetailShellProps) {
  const [card, setCard] = useState<CardWithListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { getCardAttributes, getTokenURI, getOwnerOf } = useCardForgeNFT();
  const { getListing } = useMarketplace();

  useEffect(() => {
    let ignore = false;

    async function run() {
      setIsLoading(true);
      setError(null);

      if (id.startsWith("draft-")) {
        const raw = window.localStorage.getItem("cardforge-draft-listings");
        const parsed = raw ? (JSON.parse(raw) as DraftListingRecord[]) : [];
        const found = parsed.find((entry) => entry.id === id);

        if (!ignore) {
          setCard(found ? draftRecordToCard(found) : null);
          setIsLoading(false);
          if (!found) setError("No encontramos este borrador local.");
        }
        return;
      }

      // Check if it's an on-chain token ID (numeric)
      if (/^\d+$/.test(id)) {
        try {
          const tokenId = BigInt(id);
          const attributes = await getCardAttributes(tokenId);
          const tokenURI = await getTokenURI(tokenId);
          const owner = await getOwnerOf(tokenId);
          const listing = await getListing(tokenId);

          const gatewayUrl = tokenURI.startsWith("ipfs://") 
            ? tokenURI.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")
            : tokenURI;
            
          const res = await fetch(gatewayUrl);
          const metadata: CardMetadata = await res.json();
          
          if (metadata.image.startsWith("ipfs://")) {
            metadata.image = metadata.image.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
          }

          const rarityMap = RARITIES as readonly string[];
          const rarityString = rarityMap[attributes.rarity] as Rarity;

          if (!ignore) {
            setCard({
              id: id,
              source: "onchain",
              tokenId: tokenId,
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
              listing: listing.isActive ? {
                id: id,
                seller: listing.seller,
                price: listing.price,
                priceLabel: `${formatEther(listing.price)} ETH`,
                isActive: listing.isActive,
                listedAt: listing.listedAt,
                mode: "onchain",
              } : undefined
            });
            setIsLoading(false);
          }
        } catch (e: any) {
          if (!ignore) {
            setError("No encontramos esta carta en la blockchain o hubo un error al leerla.");
            setIsLoading(false);
          }
        }
        return;
      }

      try {
        const response = await fetch(`/api/catalog/cards/${encodeURIComponent(id)}`);
        if (!response.ok) throw new Error("No se pudo cargar el detalle de la carta.");
        const payload = (await response.json()) as { data?: CardWithListing };
        if (!ignore) setCard(payload.data ?? null);
      } catch (caughtError) {
        if (!ignore) {
          setError(caughtError instanceof Error ? caughtError.message : "Error desconocido");
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    run();

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (isLoading) {
    return <div className="surface-panel rounded-3xl p-8 text-text-secondary">Cargando detalle…</div>;
  }

  if (error || !card) {
    return (
      <div className="surface-panel rounded-3xl p-8 text-text-secondary">
        {error ?? "No encontramos la carta."}
      </div>
    );
  }

  return <CardDetail card={card} />;
}
