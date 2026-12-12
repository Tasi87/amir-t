"use client";

// Imports
import { useState, useEffect, useEffectEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  WeatherData,
  ForecastDay,
  ForecastResponse,
  HourlyPoint,
  Unit,
  Suggestion,
} from "./types";
import Image from "next/image";
import LocationMap from "@/components/LocationMap";
import Forecast from "./Forecast";
import {
  X,
  LocateFixed,
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Sunrise,
  Sunset,
} from "lucide-react";
import WeatherDetail from "./WeatherDetail";
import { formatCityTime, convertTemp, convertWind } from "./utils";
import UnitToggle from "./UnitToggle";
import TemperatureChart from "./TemperatureChart";
import CityAutocomplete from "./CityAutocomplete";
//----------------------------------------

// WeatherWidget component
export default function WeatherWidget() {
  const t = useTranslations("portfolio.projects.meteo");
  const locale = useLocale();
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [dayCount, setDayCount] = useState<3 | 5>(5);
  const [unit, setUnit] = useState<Unit>("C");
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<"denied" | "unavailable" | null>(
    null,
  );
  const [hourly, setHourly] = useState<HourlyPoint[]>([]);

  const restoreLastCity = useEffectEvent(() => {
    const lastCity = localStorage.getItem("meteo-last");
    if (lastCity) {
      search(lastCity);
    }
  });

  useEffect(() => {
    const storedHistory = localStorage.getItem("meteo-history");
    if (storedHistory) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHistory(JSON.parse(storedHistory));
    }

    const storedUnit = localStorage.getItem("meteo-unit");
    if (storedUnit === "C" || storedUnit === "F") {
      setUnit(storedUnit);
    }

    restoreLastCity();
  }, []);

  async function loadWeather(query: string, displayName?: string) {
    setLoading(true);
    setError(false);
    setGeoError(null);
    setWeather(null);
    setForecast([]);
    setHourly([]);

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(`/api/weather?${query}&lang=${locale}`),
      fetch(`/api/forecast?${query}&lang=${locale}`),
    ]);

    if (!weatherRes.ok) {
      setError(true);
      setLoading(false);
      return;
    }

    const data: WeatherData = await weatherRes.json();
    const name = displayName ?? data.city;
    setWeather({ ...data, city: name });
    localStorage.setItem("meteo-last", name);
    addToHistory(name);

    if (forecastRes.ok) {
      const forecastData: ForecastResponse = await forecastRes.json();
      setForecast(forecastData.daily);
      setHourly(forecastData.hourly);
    }
    setLoading(false);
    setCity("");
  }

  function search(cityName: string) {
    loadWeather(`city=${encodeURIComponent(cityName)}`, cityName);
  }

  function searchByCoords(lat: number, lon: number) {
    loadWeather(`lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`);
  }

  function selectSuggestion(suggestion: Suggestion) {
    loadWeather(
      `lat=${suggestion.lat.toFixed(2)}&lon=${suggestion.lon.toFixed(2)}`,
      suggestion.name,
    );
  }

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    if (!city.trim()) return;
    search(city.trim());
  }

  function handleLocate() {
    if (!("geolocation" in navigator)) {
      setGeoError("unavailable");
      return;
    }

    setGeoError(null);
    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        searchByCoords(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED ? "denied" : "unavailable",
        );
      },
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }

  function addToHistory(cityName: string) {
    setHistory((prev) => {
      const withoutDuplicate = prev.filter(
        (c) => c.toLocaleLowerCase() !== cityName.toLocaleLowerCase(),
      );
      const updated = [cityName, ...withoutDuplicate].slice(0, 5);
      localStorage.setItem("meteo-history", JSON.stringify(updated));
      return updated;
    });
  }

  function removeFromHistory(cityName: string) {
    const updated = history.filter((c) => c !== cityName);
    setHistory(updated);
    localStorage.setItem("meteo-history", JSON.stringify(updated));

    if (
      weather &&
      weather.city.toLocaleLowerCase() === cityName.toLocaleLowerCase()
    ) {
      resetResult();
    }
  }

  function clearHistory() {
    setHistory([]);
    localStorage.removeItem("meteo-history");
    resetResult();
  }

  function resetResult() {
    setWeather(null);
    setForecast([]);
    setError(false);
    localStorage.removeItem("meteo-last");
    setHourly([]);
  }

  function changeUnit(newUnit: Unit) {
    setUnit(newUnit);
    localStorage.setItem("meteo-unit", newUnit);
  }

  const windLabel = unit === "F" ? "mph" : "km/h";

  return (
    <div>
      {history.length > 0 && (
        <>
          <ul className="mb-2 flex flex-wrap gap-2">
            {history.map((item) => {
              const isActive =
                weather?.city.toLocaleLowerCase() === item.toLocaleLowerCase();

              return (
                <li
                  key={item}
                  className={`flex items-center rounded-full border text-xs font-medium transition ${
                    isActive
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950 dark:text-indigo-300"
                      : "border-slate-300 text-slate-600 hover:border-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-indigo-400"
                  }`}
                >
                  <button
                    onClick={() => search(item)}
                    aria-current={isActive ? "true" : undefined}
                    className="rounded-l-full py-1 pr-1.5 pl-3 hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    {item}
                  </button>
                  <button
                    onClick={() => removeFromHistory(item)}
                    aria-label={t("removeFromHistory")}
                    className="rounded-r-full py-1 pr-2 pl-1 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            onClick={clearHistory}
            className="mb-6 text-xs font-medium text-slate-400 transition hover:text-red-600 dark:text-slate-500 dark:hover:text-red-400"
          >
            {t("clearHistory")}
          </button>
        </>
      )}
      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <CityAutocomplete
          value={city}
          onChange={setCity}
          onSelect={selectSuggestion}
          placeholder={t("placeholder")}
        />
        <button
          type="button"
          onClick={handleLocate}
          disabled={locating}
          aria-label={t("useMyLocation")}
          title={t("useMyLocation")}
          className="rounded-lg border border-slate-300 px-3 text-slate-600 transition hover:border-indigo-600 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
        >
          <LocateFixed
            className={`h-4 w-4 ${locating ? "animate-pulse" : ""}`}
          />
        </button>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          {t("search")}
        </button>
      </form>
      {geoError && (
        <p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">
          {geoError === "denied"
            ? t("locationDenied")
            : t("locationUnavailable")}
        </p>
      )}
      <UnitToggle unit={unit} onChange={changeUnit} />
      {loading && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("loading")}
        </p>
      )}
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {t("notFound")}
        </p>
      )}
      {weather && (
        <div className="flex flex-wrap gap-4 rounded-lg border border-slate-200 p-5 dark:border-slate-800">
          <div className="flex shrink-0 flex-col gap-4">
            <div className="flex items-center gap-4">
              <Image
                src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                alt={weather.description}
                width={64}
                height={64}
                unoptimized
              />
              <div>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {weather.city}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {weather.description}
                </p>
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {convertTemp(weather.temperature, unit)}°{unit}
                </p>
              </div>
            </div>
            {hourly.length > 0 && (
              <TemperatureChart
                points={hourly}
                unit={unit}
                timezone={weather.timezone}
              />
            )}
            <ul className="min-w-56 space-y-2">
              <WeatherDetail
                icon={Thermometer}
                label={t("feelsLike")}
                value={`${convertTemp(weather.feelsLike, unit)}°${unit}`}
              />
              <WeatherDetail
                icon={Droplets}
                label={t("humidity")}
                value={`${weather.humidity} %`}
              />
              <WeatherDetail
                icon={Wind}
                label={t("wind")}
                value={`${convertWind(weather.windSpeed, unit)} ${windLabel}`}
              />
              <WeatherDetail
                icon={Gauge}
                label={t("pressure")}
                value={`${weather.pressure} hPa`}
              />
              <WeatherDetail
                icon={Sunrise}
                label={t("sunrise")}
                value={formatCityTime(
                  weather.sunrise,
                  weather.timezone,
                  locale,
                )}
              />
              <WeatherDetail
                icon={Sunset}
                label={t("sunset")}
                value={formatCityTime(weather.sunset, weather.timezone, locale)}
              />
            </ul>
          </div>
          <div className="min-w-70 flex-1 max-[550px]:w-full">
            <LocationMap lat={weather.lat} lon={weather.lon} />
            {forecast.length > 0 && (
              <>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setDayCount(3)}
                    className={
                      dayCount === 3
                        ? "rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                        : "rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-400"
                    }
                  >
                    3 {t("days")}
                  </button>
                  <button
                    onClick={() => setDayCount(5)}
                    className={
                      dayCount === 5
                        ? "rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                        : "rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-400"
                    }
                  >
                    5 {t("days")}
                  </button>
                </div>
                <Forecast days={forecast} dayCount={dayCount} unit={unit} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
