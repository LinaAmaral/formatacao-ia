import { afterEach, describe, expect, it, vi } from "vitest";
import WeatherProviderError from "../../errors/weather-provider.error.js";
import { getForecast, searchCity } from "./open-meteo.client.js";

const stubResponse = (body: object, status = 200) => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("OpenMeteoClient", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the first matching city", async () => {
    stubResponse({ results: [{ name: "Recife", country: "Brasil", latitude: 1, longitude: 2 }] });

    const location = await searchCity("recife");

    expect(location).toEqual({ city: "Recife", country: "Brasil", latitude: 1, longitude: 2 });
  });

  it("returns null when no city matches", async () => {
    stubResponse({});

    expect(await searchCity("xyz")).toBeNull();
  });

  it("requests 7 days in km/h and maps the daily series", async () => {
    const fetchMock = stubResponse({
      current: { temperature_2m: 20, weather_code: 3 },
      daily: {
        time: ["2026-01-15"],
        weather_code: [0],
        temperature_2m_min: [15],
        temperature_2m_max: [25],
        wind_speed_10m_max: [12],
      },
    });

    const forecast = await getForecast({ latitude: 1, longitude: 2 });

    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get("forecast_days")).toBe("7");
    expect(url.searchParams.get("wind_speed_unit")).toBe("kmh");
    expect(forecast.days).toEqual([
      { date: "2026-01-15", minTemperature: 15, maxTemperature: 25, windSpeed: 12, weatherCode: 0 },
    ]);
  });

  it("throws a provider error on an HTTP failure", async () => {
    stubResponse({}, 503);

    await expect(searchCity("recife")).rejects.toThrow(WeatherProviderError);
  });

  it("throws a provider error on an unexpected payload", async () => {
    stubResponse({});

    await expect(getForecast({ latitude: 1, longitude: 2 })).rejects.toThrow(WeatherProviderError);
  });
});
