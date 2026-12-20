"use client";

// Imports
import { useLocale, useTranslations } from "next-intl";
import type { ForecastDay, Unit } from "./types";
import { convertTemp } from "./utils";
import Image from "next/image";
//------------------

type Props = {
  days: ForecastDay[];
  dayCount: 3 | 5;
  unit: Unit;
};

export default function Forecast({ days, dayCount, unit }: Props) {
  const t = useTranslations("portfolio.projects.meteo");
  const locale = useLocale();
  const visibleDays = days.slice(0, dayCount);

  return (
    <div className="mt-4">
      <p className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
        {t("forecastTitle")}
      </p>
      <div className="flex gap-3 overflow-x-auto">
        {visibleDays.map((day) => (
          <div
            key={day.date}
            className="flex min-w-22.5 flex-col items-center gap-1 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
          >
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {new Date(day.date).toLocaleDateString(locale, {
                weekday: "short",
              })}
            </span>
            <Image
              src={`https://openweathermap.org/img/wn/${day.icon}.png`}
              alt={day.description}
              width={40}
              height={40}
              unoptimized
            />
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {convertTemp(day.maxTemp, unit)}°
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {convertTemp(day.minTemp, unit)}°
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
