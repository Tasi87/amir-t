export type WeatherData = {
  city: string;
  temperature: number;
  description: string;
  icon: string;
  lat: number;
  lon: number;
};

export type ForecastDay = {
  date: string;
  minTemp: number;
  maxTemp: number;
  description: string;
  icon: string;
};
