export type ConditionCategory = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export interface Condition {
  category: ConditionCategory;
  description: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Place {
  city: string;
  country: string;
}

export interface Location extends Coordinates, Place {}

export interface RawDay {
  date: string;
  minTemperature: number;
  maxTemperature: number;
  windSpeed: number;
  weatherCode: number;
}

export interface RawForecast {
  currentTemperature: number;
  currentWeatherCode: number;
  days: RawDay[];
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
  coordinates: Coordinates;
  current: { temperature: number; condition: Condition };
  forecast: DailyForecast[];
}
