import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import createApp from "./app.js";
import WeatherProviderError from "./errors/weather-provider.error.js";
import createWeatherService from "./services/weather.service.js";

const gateways = {
  searchCity: vi.fn(),
  getForecast: vi.fn(),
  findPlace: vi.fn(),
};

describe("GET /api/weather (integration)", () => {
  let server: Server;
  let baseUrl: string;

  const start = async (isWithinRateLimit?: () => boolean) => {
    server = createApp({ weatherService: createWeatherService(gateways), isWithinRateLimit });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  };

  const request = async (path: string, method = "GET") => {
    const response = await fetch(`${baseUrl}${path}`, { method });
    const body = (await response.json()) as { message?: string; current: { temperature: number } };
    return { status: response.status, body };
  };

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    gateways.searchCity.mockReset().mockResolvedValue({
      city: "Recife",
      country: "Brasil",
      latitude: 1,
      longitude: 2,
    });
    gateways.getForecast
      .mockReset()
      .mockResolvedValue({ currentTemperature: 28, currentWeatherCode: 0, days: [] });
    gateways.findPlace.mockReset().mockResolvedValue(null);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });

  it.each(["?city=Recife", "?lat=1&lon=2"])("returns 200 for %s", async (query) => {
    await start();

    const { status, body } = await request(`/api/weather${query}`);

    expect(status).toBe(200);
    expect(body.current.temperature).toBe(28);
  });

  it.each(["", "?city=%20", "?lat=1", "?lat=abc&lon=2", "?lat=91&lon=2"])(
    "returns 400 for '%s'",
    async (query) => {
      await start();

      const { status, body } = await request(`/api/weather${query}`);

      expect(status).toBe(400);
      expect(body.message).toBe("Informe uma cidade ou coordenadas válidas");
    },
  );

  it("returns 404 for an unknown city", async () => {
    gateways.searchCity.mockResolvedValue(null);
    await start();

    const { status, body } = await request("/api/weather?city=xyz");

    expect(status).toBe(404);
    expect(body.message).toBe("Cidade não encontrada");
  });

  it("returns 502 when the provider fails", async () => {
    gateways.getForecast.mockRejectedValue(new WeatherProviderError());
    await start();

    expect((await request("/api/weather?city=Recife")).status).toBe(502);
  });

  it("returns 500 on an unexpected error", async () => {
    gateways.getForecast.mockRejectedValue(new Error("boom"));
    await start();

    const { status, body } = await request("/api/weather?city=Recife");

    expect(status).toBe(500);
    expect(body.message).toBe("Erro inesperado");
  });

  it("returns 429 above the rate limit", async () => {
    await start(() => false);

    expect((await request("/api/weather?city=Recife")).status).toBe(429);
  });

  it("returns 405 for other methods and 404 for other paths", async () => {
    await start();

    expect((await request("/api/weather", "POST")).status).toBe(405);
    expect((await request("/unknown")).status).toBe(404);
  });
});
