import { NextResponse } from "next/server";
import { featuredPokemonQuery, normalizePokemonCard } from "@/lib/pokemon-catalog";

const API_URL = "https://api.pokemontcg.io/v2/cards";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const limit = Number.parseInt(url.searchParams.get("limit") ?? "8", 10);
  const safeLimit = Number.isNaN(limit) ? 8 : Math.max(1, Math.min(limit, 12));

  const headers = process.env.POKEMON_TCG_API_KEY
    ? { "X-Api-Key": process.env.POKEMON_TCG_API_KEY }
    : undefined;

  const response = await fetch(`${API_URL}?${featuredPokemonQuery(safeLimit).toString()}`, {
    headers,
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Failed to fetch card catalog" }, { status: 502 });
  }

  const payload = (await response.json()) as { data?: unknown[] };
  const cards = Array.isArray(payload.data) ? payload.data : [];
  const uniqueByName = new Map<string, unknown>();

  for (const card of cards) {
    const name = typeof card === "object" && card && "name" in card ? String(card.name) : "";
    if (name && !uniqueByName.has(name.toLowerCase())) {
      uniqueByName.set(name.toLowerCase(), card);
    }
  }

  const normalized = [...uniqueByName.values()].slice(0, safeLimit).map((card) =>
    normalizePokemonCard(card as never),
  );

  return NextResponse.json({ data: normalized });
}
