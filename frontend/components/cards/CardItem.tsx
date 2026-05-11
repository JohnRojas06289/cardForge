import Link from "next/link";
import { CardArt } from "@/components/cards/CardArt";
import { RARITY_STYLES } from "@/constants/rarities";
import { cn, slugFromId } from "@/lib/utils";
import type { CardWithListing } from "@/types/card";

interface CardItemProps {
  card: CardWithListing;
}

export function CardItem({ card }: CardItemProps) {
  const rarityStyle = RARITY_STYLES[card.attributes.rarity];

  return (
    <Link
      href={`/card/${slugFromId(card.id)}`}
      className="group surface-panel rounded-[1.45rem] p-3 transition duration-300 hover:-translate-y-1 hover:border-accent-gold/25"
    >
      <CardArt card={card} className="h-[15.75rem] sm:h-[17rem] xl:h-[17.5rem]" />
      <div className="mt-3 space-y-2.5 px-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-base text-white transition group-hover:text-accent-gold-light sm:text-lg">
              {card.metadata.name}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
              {card.collection?.setSeries
                ? `${card.collection.setSeries} · ${card.collection.setName}`
                : card.metadata.description}
            </p>
          </div>
          <span
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]",
              rarityStyle.badge,
            )}
          >
            {card.attributes.rarity}
          </span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-white/4 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-text-secondary">
                {card.listing?.mode === "reference" ? "Precio de referencia" : "Precio pedido"}
              </p>
              <p className="mt-1 font-mono text-xs text-accent-gold-light sm:text-sm">
                {card.listing?.priceLabel ?? "Sin precio"}
              </p>
            </div>
            <span className="text-xs font-semibold text-white sm:text-sm">Ver detalle →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
