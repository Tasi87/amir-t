export function buildLocationQuery(
  searchParams: URLSearchParams,
): string | null {
  const city = searchParams.get("city");
  if (city) return `q=${encodeURIComponent(city.trim().toLowerCase())}`;

  const latRaw = searchParams.get("lat");
  const lonRaw = searchParams.get("lon");
  if (!latRaw || !lonRaw) return null;

  const lat = Number(latRaw);
  const lon = Number(lonRaw);
  const valid =
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lon) <= 180;

  return valid ? `lat=${lat}&lon=${lon}` : null;
}
