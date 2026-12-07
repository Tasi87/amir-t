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
