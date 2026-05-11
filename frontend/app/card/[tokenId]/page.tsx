import Link from "next/link";
import { CardDetailShell } from "@/components/cards/CardDetailShell";

interface CardPageProps {
  params: Promise<{ tokenId: string }>;
}

export default async function CardPage({ params }: CardPageProps) {
  const { tokenId } = await params;
  const id = decodeURIComponent(tokenId);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-gold-light/80">
            Card detail
          </p>
          <h1 className="mt-2 text-3xl text-white">Ficha de carta</h1>
        </div>
        <Link
          href="/marketplace"
          className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-text-primary transition hover:border-accent-gold/40 hover:text-accent-gold-light"
        >
          Volver al marketplace
        </Link>
      </div>

      <CardDetailShell id={id} />
    </div>
  );
}
