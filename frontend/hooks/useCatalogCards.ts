"use client";

import { useEffect, useState } from "react";
import type { CardWithListing } from "@/types/card";

interface UseCatalogCardsOptions {
  limit?: number;
}

export function useCatalogCards({ limit = 8 }: UseCatalogCardsOptions = {}) {
  const [cards, setCards] = useState<CardWithListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function run() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/catalog/cards?limit=${limit}`);
        if (!response.ok) throw new Error("No se pudo cargar el catálogo externo.");

        const payload = (await response.json()) as { data?: CardWithListing[] };
        if (!ignore) {
          setCards(payload.data ?? []);
        }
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
  }, [limit]);

  return { cards, isLoading, error };
}
