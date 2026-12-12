export type WeatherData = {
  city: string;
  temperature: number;
  feelsLike: number;
  description: string;
  icon: string;
  lat: number;
  lon: number;
  humidity: number;
  pressure: number;
  windSpeed: number; // m/s
  sunrise: number;
  sunset: number;
  timezone: number;
};

export type ForecastDay = {
  date: string;
  minTemp: number;
  maxTemp: number;
  description: string;
  icon: string;
};

export type Unit = "C" | "F";

export type HourlyPoint = {
  time: number; // unix seconds (UTC)
  temp: number; // °C
};

export type ForecastResponse = {
  daily: ForecastDay[];
  hourly: HourlyPoint[];
};

export type Suggestion = {
  id: number;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
};
