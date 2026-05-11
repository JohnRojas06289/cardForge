import { NextResponse } from "next/server";
import { normalizePokemonCard } from "@/lib/pokemon-catalog";

const API_URL = "https://api.pokemontcg.io/v2/cards";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const headers = process.env.POKEMON_TCG_API_KEY
    ? { "X-Api-Key": process.env.POKEMON_TCG_API_KEY }
    : undefined;

  const response = await fetch(
    `${API_URL}/${encodeURIComponent(id)}?select=id,name,hp,types,artist,rarity,number,images,attacks,weaknesses,set,tcgplayer`,
    {
      headers,
      next: { revalidate: 3600 },
    },
  );

  if (!response.ok) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const payload = (await response.json()) as { data?: unknown };
  if (!payload.data) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json({ data: normalizePokemonCard(payload.data as never) });
}
