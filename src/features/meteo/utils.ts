// Imports
import type { Unit } from "./types";
//---------------------

export function convertTemp(celsius: number, unit: Unit) {
  const value = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(value);
}

export function convertWind(meterPerSecond: number, unit: Unit) {
  const value = unit === "F" ? meterPerSecond * 2.23694 : meterPerSecond;
  return Math.round(value);
}

export function formatCityTime(
  unixSeconds: number,
  timezoneOffset: number,
  locale: string,
) {
  return new Date((unixSeconds + timezoneOffset) * 1000).toLocaleTimeString(
    locale,
    { hour: "2-digit", minute: "2-digit", timeZone: "UTC" },
  );
}
