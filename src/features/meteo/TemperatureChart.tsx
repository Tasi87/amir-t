"use client";

// Imports
import { useLocale, useTranslations } from "next-intl";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HourlyPoint, Unit } from "./types";
import { convertTemp, formatCityTime } from "./utils";
//------------------------------------

type Props = {
  points: HourlyPoint[];
  unit: Unit;
  timezone: number;
};

export default function TemperatureChart({ points, unit, timezone }: Props) {
  const t = useTranslations("portfolio.projects.meteo");
  const locale = useLocale();

  const data = points.map((point) => ({
    label: formatCityTime(point.time, timezone, locale),
    temp: convertTemp(point.temp, unit),
  }));

  return (
    <figure className="w-full text-slate-500 dark:text-slate-400">
      <figcaption className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
        {t("chartTitle")}
      </figcaption>
      <ResponsiveContainer width="100%" height={192}>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            stroke="currentColor"
            strokeOpacity={0.15}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "currentColor", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            minTickGap={16}
          />
          <YAxis
            tick={{ fill: "currentColor", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={36}
            allowDecimals={false}
            domain={["dataMin - 2", "dataMax + 2"]}
            tickFormatter={(value) => `${value}°`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              border: "none",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "#cbd5e1" }}
            itemStyle={{ color: "#f1f5f9" }}
            formatter={(value) => `${value}°${unit}`}
          />
          <Area
            type="monotone"
            dataKey="temp"
            name={t("temperature")}
            stroke="#6366f1"
            strokeWidth={2}
            fill="#6366f1"
            fillOpacity={0.15}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
}
