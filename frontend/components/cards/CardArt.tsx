/* eslint-disable @next/next/no-img-element */
import { ELEMENT_STYLES, RARITY_STYLES } from "@/constants/rarities";
import { cn } from "@/lib/utils";
import type { CardWithListing } from "@/types/card";

interface CardArtProps {
  card: CardWithListing;
  className?: string;
}

export function CardArt({ card, className }: CardArtProps) {
  const rarityStyle = RARITY_STYLES[card.attributes.rarity];
  const elementStyle = ELEMENT_STYLES[card.attributes.element];
  const image = card.metadata.image;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[1.3rem] border bg-gradient-to-br p-2.5",
        rarityStyle.frame,
        rarityStyle.accent,
        rarityStyle.glow,
        className,
      )}
    >
      {image ? (
        <img
          src={image}
          alt={card.metadata.name}
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.03]"
        />
      ) : null}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,12,0.1),rgba(7,7,12,0.8)_62%,rgba(7,7,12,0.95))]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.22),transparent_30%)]" />

      <div className="relative flex h-full flex-col justify-between rounded-[1rem] border border-white/10 bg-black/20 p-2.5 backdrop-blur-[2px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/70">
              {card.collection?.game ?? "CardForge"}
            </p>
            <h3 className="mt-1.5 font-display text-base leading-tight text-white sm:text-lg">
              {card.metadata.name}
            </h3>
          </div>
          <span className={cn("text-xl drop-shadow-md", elementStyle.tint)}>
            {elementStyle.icon}
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
            <StatChip label="ATK" value={card.attributes.attack} />
            <StatChip label="DEF" value={card.attributes.defense} />
            <StatChip label="SPD" value={card.attributes.speed} />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span
              className={cn(
                "rounded-full border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em]",
                rarityStyle.badge,
              )}
            >
              {card.attributes.rarity}
            </span>
            <span className="rounded-full border border-white/10 bg-black/25 px-2 py-1 text-[9px] text-white/80">
              {card.source === "draft" ? "Community Draft" : card.collection?.setName ?? "Reference Card"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatChipProps {
  label: string;
  value: number;
}

function StatChip({ label, value }: StatChipProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/35 px-2 py-2 shadow-lg shadow-black/10">
      <p className="text-white/60">{label}</p>
      <p className="mt-1 text-sm text-white sm:text-base">{value}</p>
    </div>
  );
}
