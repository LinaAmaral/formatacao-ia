import CityNotFoundError from "../errors/city-not-found.error.js";
import type { Coordinates, Location, Place, RawForecast, WeatherReport } from "../types/weather.js";
import describeWeatherCode from "./weather-condition.js";

export interface WeatherGateways {
  searchCity: (name: string) => Promise<Location | null>;
  getForecast: (coordinates: Coordinates) => Promise<RawForecast>;
  findPlace: (coordinates: Coordinates) => Promise<Place | null>;
}

export interface WeatherService {
  getByCity: (name: string) => Promise<WeatherReport>;
  getByCoordinates: (coordinates: Coordinates) => Promise<WeatherReport>;
}

const buildReport = (
  coordinates: Coordinates,
  place: Place | null,
  forecast: RawForecast,
): WeatherReport => ({
  city: place?.city ?? null,
  country: place?.country ?? null,
  coordinates: { latitude: coordinates.latitude, longitude: coordinates.longitude },
  current: {
    temperature: forecast.currentTemperature,
    condition: describeWeatherCode(forecast.currentWeatherCode),
  },
  forecast: forecast.days.map((day) => ({
    date: day.date,
    minTemperature: day.minTemperature,
    maxTemperature: day.maxTemperature,
    windSpeed: day.windSpeed,
    condition: describeWeatherCode(day.weatherCode),
  })),
});

const createWeatherService = (gateways: WeatherGateways): WeatherService => ({
  getByCity: async (name) => {
    const location = await gateways.searchCity(name);
    if (!location) throw new CityNotFoundError();
    const forecast = await gateways.getForecast(location);
    return buildReport(location, location, forecast);
  },
  getByCoordinates: async (coordinates) => {
    const [forecast, place] = await Promise.all([
      gateways.getForecast(coordinates),
      gateways.findPlace(coordinates),
    ]);
    return buildReport(coordinates, place, forecast);
  },
});

export default createWeatherService;
