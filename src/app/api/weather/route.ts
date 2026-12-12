// Imports
import { NextResponse } from "next/server";
import type { WeatherData } from "@/features/meteo/types";
import { buildLocationQuery } from "@/features/meteo/locationQuery";
import { CACHE_SECONDS } from "@/features/meteo/cache";
//-------------------------------

// API route handler
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const location = buildLocationQuery(searchParams);
  const lang = encodeURIComponent(searchParams.get("lang") ?? "en");

  if (!location) {
    return NextResponse.json(
      { error: "Location parameter is required" },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${location}&appid=${apiKey}&units=metric&lang=${lang}`,
    { next: { revalidate: CACHE_SECONDS.weather } },
  );

  if (!res.ok) {
    return NextResponse.json({ message: "City not found" }, { status: 404 });
  }

  const data = await res.json();

  const weather: WeatherData = {
    city: data.name,
    temperature: data.main.temp,
    feelsLike: data.main.feels_like,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    lat: data.coord.lat,
    lon: data.coord.lon,
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    windSpeed: data.wind.speed,
    sunrise: data.sys.sunrise,
    sunset: data.sys.sunset,
    timezone: data.timezone,
  };

  return NextResponse.json(weather);
}
