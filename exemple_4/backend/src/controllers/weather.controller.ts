import CityNotFoundError from "../errors/city-not-found.error.js";
import WeatherProviderError from "../errors/weather-provider.error.js";
import type { WeatherService } from "../services/weather.service.js";
import type { Coordinates } from "../types/weather.js";

const MAX_CITY_LENGTH = 100;
const MAX_LATITUDE = 90;
const MAX_LONGITUDE = 180;

export interface HttpResult {
  status: number;
  body: object;
}

const parseCoordinate = (value: string | null, limit: number): number | null => {
  if (!value?.trim()) return null;
  const coordinate = Number(value);
  return Math.abs(coordinate) <= limit ? coordinate : null;
};

const parseCoordinates = (query: URLSearchParams): Coordinates | null => {
  const latitude = parseCoordinate(query.get("lat"), MAX_LATITUDE);
  const longitude = parseCoordinate(query.get("lon"), MAX_LONGITUDE);
  if (latitude === null || longitude === null) return null;
  return { latitude, longitude };
};

const toErrorResult = (error: unknown): HttpResult => {
  if (error instanceof CityNotFoundError) return { status: 404, body: { message: error.message } };
  console.error(error);
  if (error instanceof WeatherProviderError) {
    return { status: 502, body: { message: error.message } };
  }
  return { status: 500, body: { message: "Erro inesperado" } };
};

const findReport = async (query: URLSearchParams, service: WeatherService) => {
  const city = query.get("city")?.trim();
  if (city && city.length <= MAX_CITY_LENGTH) return service.getByCity(city);
  if (city) return null;
  const coordinates = parseCoordinates(query);
  return coordinates ? service.getByCoordinates(coordinates) : null;
};

const getWeather = async (query: URLSearchParams, service: WeatherService): Promise<HttpResult> => {
  try {
    const report = await findReport(query, service);
    if (report) return { status: 200, body: report };
    return { status: 400, body: { message: "Informe uma cidade ou coordenadas válidas" } };
  } catch (error) {
    return toErrorResult(error);
  }
};

export default getWeather;
