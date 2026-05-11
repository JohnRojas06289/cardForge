import { CardItem } from "@/components/cards/CardItem";
import type { CardWithListing } from "@/types/card";

interface CardGridProps {
  cards: CardWithListing[];
  emptyMessage?: string;
}

export function CardGrid({ cards, emptyMessage }: CardGridProps) {
  if (!cards.length) {
    return (
      <div className="surface-panel rounded-3xl p-8 text-center text-text-secondary">
        {emptyMessage ?? "No hay cartas disponibles todavía."}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {cards.map((card) => (
        <CardItem key={card.id} card={card} />
      ))}
    </div>
  );
}
