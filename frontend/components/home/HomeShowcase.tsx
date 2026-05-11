"use client";

import Link from "next/link";
import { CardGrid } from "@/components/cards/CardGrid";
import { StatCard } from "@/components/ui/StatCard";
import { useCatalogCards } from "@/hooks/useCatalogCards";

export function HomeShowcase() {
  const { cards, isLoading, error } = useCatalogCards({ limit: 4 });

  return (
    <div className="space-y-16">
      <section className="surface-panel gold-ring overflow-hidden rounded-[2rem] p-8 sm:p-10 lg:p-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent-gold-light/80">
              Real card feed + community NFT drafts
            </p>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-5xl leading-tight sm:text-6xl lg:text-7xl">
                Discover. Photograph. <span className="text-fantasy">Mint.</span>
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-text-secondary">
                El catálogo ya puede consumir cartas reales del Pokémon TCG como feed de
                referencia y, en paralelo, la comunidad puede preparar publicaciones con
                fotos propias antes de mintear como NFT.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/marketplace"
                className="rounded-full bg-accent-gold px-6 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light"
              >
                Explorar marketplace
              </Link>
              <Link
                href="/mint"
                className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-text-primary transition hover:border-accent-gold/40 hover:text-accent-gold-light"
              >
                Publicar foto de carta
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <StatCard
              label="External feed"
              value={isLoading ? "…" : cards.length.toString()}
              detail="Cartas reales consultadas desde una API pública de TCG para enriquecer el marketplace."
            />
            <StatCard
              label="Draft ready"
              value="IPFS next"
              detail="Las publicaciones de fotos quedan listas como borrador para subirlas luego a IPFS y mintearlas on-chain."
            />
            <StatCard
              label="Marketplace mode"
              value="Hybrid"
              detail="Feed de referencia externo + publicaciones propias de comunidad para el flujo NFT real."
            />
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-gold-light/80">
              Real card data
            </p>
            <h2 className="mt-2 text-3xl text-white">Cartas bonitas con datos reales</h2>
          </div>
          <Link
            href="/marketplace"
            className="text-sm font-semibold text-accent-gold-light transition hover:text-white"
          >
            Ver catálogo completo →
          </Link>
        </div>

        {error ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">{error}</div>
        ) : isLoading ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">Cargando cartas reales…</div>
        ) : (
          <CardGrid cards={cards} />
        )}
      </section>
    </div>
  );
}
