export type ConditionCategory = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export interface Condition {
  category: ConditionCategory;
  description: string;
}

export interface DailyForecast {
  date: string;
  minTemperature: number;
  maxTemperature: number;
  windSpeed: number;
  condition: Condition;
}

export interface WeatherReport {
  city: string | null;
  country: string | null;
  coordinates: { latitude: number; longitude: number };
  current: { temperature: number; condition: Condition };
  forecast: DailyForecast[];
}

export type WeatherQuery = { city: string } | { latitude: number; longitude: number };
