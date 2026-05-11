"use client";

import { CardGrid } from "@/components/cards/CardGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { useCatalogCards } from "@/hooks/useCatalogCards";
import { useOnChainListings } from "@/hooks/useOnChainListings";

export function MarketplaceShell() {
  const { cards, isLoading, error } = useCatalogCards({ limit: 8 });
  const { cards: onChainCards, isLoading: isLoadingOnChain, error: onChainError } = useOnChainListings();

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Marketplace"
        title="Feed de cartas"
        description="Aquí encontrarás tanto las cartas generadas por la comunidad y registradas en la blockchain como las cartas del catálogo de referencia."
      />

      <section className="space-y-5">
        <div className="surface-panel rounded-3xl p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent-gold-light/80">
            Community NFTs
          </p>
          <h2 className="mt-3 text-2xl text-white">Cartas en venta (On-Chain)</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-text-secondary">
            Estas son cartas reales alojadas en la blockchain que los usuarios han listado en el marketplace.
          </p>
        </div>

        {onChainError ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">{onChainError}</div>
        ) : isLoadingOnChain ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">
            Cargando listings on-chain…
          </div>
        ) : (
          <CardGrid
            cards={onChainCards}
            emptyMessage="Todavía no hay NFTs listados en el marketplace. Sé el primero en forgar uno y ponerlo a la venta."
          />
        )}
      </section>

      <section className="space-y-5">
        <div className="surface-panel rounded-3xl p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent-gold-light/80">
            API-backed catalog
          </p>
          <h2 className="mt-3 text-2xl text-white">Pokémon TCG reference feed</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-text-secondary">
            Estas cartas vienen de un API público y sirven como catálogo atractivo y con
            datos reales. Mi recomendación es usarlas solo como referencia visual.
          </p>
        </div>

        {error ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">{error}</div>
        ) : isLoading ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">
            Cargando catálogo externo…
          </div>
        ) : (
          <CardGrid cards={cards} />
        )}
      </section>

    </div>
  );
}
