// Imports
import { NextResponse } from "next/server";
import type { Suggestion } from "@/features/meteo/types";
import { CACHE_SECONDS } from "@/features/meteo/cache";
//---------------------------------------

const LANGHUAGES = ["sk", "en", "de"];

type GeoResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 100);
  const langParam = searchParams.get("lang") ?? "en";
  const lang = LANGHUAGES.includes(langParam) ? langParam : "en";

  if (q.length < 3) {
    return NextResponse.json([]);
  }

  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.toLowerCase())}&count=5&language=${lang}&format=json`,
    { next: { revalidate: CACHE_SECONDS.geocode } },
  );

  if (!res.ok) {
    return NextResponse.json(
      { message: "Geocoding service unavailable" },
      { status: 502 },
    );
  }

  const data: { results?: GeoResult[] } = await res.json();

  const suggestions: Suggestion[] = (data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    region: r.admin1 ?? "",
    country: r.country ?? "",
    lat: r.latitude,
    lon: r.longitude,
  }));

  return NextResponse.json(suggestions);
}
