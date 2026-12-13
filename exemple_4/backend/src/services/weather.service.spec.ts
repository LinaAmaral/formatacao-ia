import { describe, expect, it, vi } from "vitest";
import CityNotFoundError from "../errors/city-not-found.error.js";
import createWeatherService from "./weather.service.js";

const location = { city: "Recife", country: "Brasil", latitude: -8.05, longitude: -34.9 };
const rawForecast = {
  currentTemperature: 28,
  currentWeatherCode: 0,
  days: [
    { date: "2026-01-15", minTemperature: 24, maxTemperature: 31, windSpeed: 18, weatherCode: 61 },
  ],
};

const createGateways = () => ({
  searchCity: vi.fn().mockResolvedValue(location),
  getForecast: vi.fn().mockResolvedValue(rawForecast),
  findPlace: vi.fn().mockResolvedValue({ city: "Olinda", country: "Brasil" }),
});

describe("WeatherService", () => {
  it("builds the report of a city", async () => {
    const service = createWeatherService(createGateways());

    const report = await service.getByCity("recife");

    expect(report).toMatchObject({
      city: "Recife",
      country: "Brasil",
      coordinates: { latitude: -8.05, longitude: -34.9 },
      current: { temperature: 28, condition: { category: "clear" } },
      forecast: [{ date: "2026-01-15", windSpeed: 18, condition: { category: "rain" } }],
    });
  });

  it("throws when the city does not exist", async () => {
    const gateways = { ...createGateways(), searchCity: vi.fn().mockResolvedValue(null) };
    const service = createWeatherService(gateways);

    await expect(service.getByCity("xyz")).rejects.toThrow(CityNotFoundError);
    expect(gateways.getForecast).not.toHaveBeenCalled();
  });

  it("names the place found for the coordinates", async () => {
    const service = createWeatherService(createGateways());

    const report = await service.getByCoordinates({ latitude: -8, longitude: -34.8 });

    expect(report.city).toBe("Olinda");
  });

  it("returns a null city when the place is unknown", async () => {
    const gateways = { ...createGateways(), findPlace: vi.fn().mockResolvedValue(null) };
    const service = createWeatherService(gateways);

    const report = await service.getByCoordinates({ latitude: 0, longitude: 0 });

    expect(report).toMatchObject({ city: null, country: null });
  });
});
