// Imports
import { NextResponse } from "next/server";
import type { ForecastDay, HourlyPoint } from "@/features/meteo/types";
import { buildLocationQuery } from "@/features/meteo/locationQuery";
import { CACHE_SECONDS } from "@/features/meteo/cache";
//---------------------

type ForecastEntry = {
  dt: number;
  dt_txt: string;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
  };
  weather: { description: string; icon: string }[];
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const location = buildLocationQuery(searchParams);
  const lang = encodeURIComponent(searchParams.get("lang") ?? "en");

  if (!location) {
    return NextResponse.json(
      { message: "Location is required" },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?${location}&appid=${apiKey}&units=metric&lang=${lang}`,
    { next: { revalidate: CACHE_SECONDS.forecast } },
  );

  if (!res.ok) {
    const status = res.status === 404 ? 404 : 500;
    return NextResponse.json({ message: "Weather request failed" }, { status });
  }

  const data: { list: ForecastEntry[] } = await res.json();

  const grouped: Record<string, ForecastEntry[]> = {};

  for (const entry of data.list) {
    const data = entry.dt_txt.split(" ")[0];
    if (!grouped[data]) grouped[data] = [];
    grouped[data].push(entry);
  }

  const forecast: ForecastDay[] = Object.entries(grouped)
    .slice(0, 5)
    .map(([date, entries]) => {
      const temps = entries.flatMap((e) => [e.main.temp_min, e.main.temp_max]);
      const midday =
        entries.find((e) => e.dt_txt.includes("12:00:00")) ?? entries[0];

      return {
        date,
        minTemp: Math.min(...temps),
        maxTemp: Math.max(...temps),
        description: midday.weather[0].description,
        icon: midday.weather[0].icon,
      };
    });

  const hourly: HourlyPoint[] = data.list.slice(0, 8).map((entry) => ({
    time: entry.dt,
    temp: entry.main.temp,
  }));

  return NextResponse.json({ daily: forecast, hourly });
}
