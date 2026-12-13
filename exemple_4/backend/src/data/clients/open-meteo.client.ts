import WeatherProviderError from "../../errors/weather-provider.error.js";
import type { Coordinates, Location, RawForecast } from "../../types/weather.js";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const REQUEST_TIMEOUT_MS = 8000;
const FORECAST_DAYS = 7;

interface GeocodingResponse {
  results?: { name: string; country?: string; latitude: number; longitude: number }[];
}

interface ForecastResponse {
  current: { temperature_2m: number; weather_code: number };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_min: number[];
    temperature_2m_max: number[];
    wind_speed_10m_max: number[];
  };
}

const requestJson = async <T>(url: URL): Promise<T> => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch (error) {
    throw new WeatherProviderError({ cause: error });
  }
};

export const searchCity = async (name: string): Promise<Location | null> => {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({ name, count: "1", language: "pt" }).toString();
  const body = await requestJson<GeocodingResponse>(url);
  const match = body.results?.[0];
  if (!match) return null;
  return {
    city: match.name,
    country: match.country ?? "",
    latitude: match.latitude,
    longitude: match.longitude,
  };
};

const toRawForecast = ({ current, daily }: ForecastResponse): RawForecast => ({
  currentTemperature: current.temperature_2m,
  currentWeatherCode: current.weather_code,
  days: daily.time.map((date, index) => ({
    date,
    minTemperature: daily.temperature_2m_min[index],
    maxTemperature: daily.temperature_2m_max[index],
    windSpeed: daily.wind_speed_10m_max[index],
    weatherCode: daily.weather_code[index],
  })),
});

export const getForecast = async (coordinates: Coordinates): Promise<RawForecast> => {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: "temperature_2m,weather_code",
    daily: "weather_code,temperature_2m_min,temperature_2m_max,wind_speed_10m_max",
    wind_speed_unit: "kmh",
    timezone: "auto",
    forecast_days: String(FORECAST_DAYS),
  }).toString();
  const body = await requestJson<ForecastResponse>(url);
  if (!body.current || !body.daily?.time) throw new WeatherProviderError();
  return toRawForecast(body);
};
