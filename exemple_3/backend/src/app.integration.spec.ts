import { createServer, Server } from 'node:http';
import { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import createRequestHandler from './app';
import WeatherController from './controllers/weather.controller';
import WeatherProviderError from './errors/weather-provider-error';
import RateLimiter from './http/rate-limiter';
import WeatherService from './services/weather.service';
import { RawForecast } from './types/weather';

const forecast: RawForecast = {
    timezone: 'America/Sao_Paulo',
    currentTemperature: 22,
    currentWeatherCode: 61,
    daily: [{ date: '2026-12-12', weatherCode: 61, minTemperature: 18, maxTemperature: 24, windSpeed: 10 }]
};

const weatherProvider = {
    findCity: vi.fn(),
    fetchForecast: vi.fn()
};

let server: Server;
let baseUrl: string;

const startServer = async (rateLimiter = new RateLimiter()): Promise<void> => {
    const weatherController = new WeatherController(new WeatherService(weatherProvider));
    server = createServer(createRequestHandler({ weatherController, rateLimiter }));
    await new Promise<void>((resolve) => server.listen(0, resolve));
    baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
};

describe('HTTP endpoints (integration)', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(async () => {
        await new Promise<void>((resolve) => server.close(() => resolve()));
        vi.restoreAllMocks();
    });

    it('GET /health should return 200', async () => {
        await startServer();

        const response = await fetch(`${baseUrl}/health`);

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ status: 'healthy' });
    });

    it('GET /api/weather?city should return 200 with the report and security headers', async () => {
        weatherProvider.findCity.mockResolvedValue({ name: 'Curitiba', country: 'Brasil', latitude: -25.4, longitude: -49.2 });
        weatherProvider.fetchForecast.mockResolvedValue(forecast);
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather?city=Curitiba`);
        const body = (await response.json()) as { daily: unknown[] };

        expect(response.status).toBe(200);
        expect(response.headers.get('x-content-type-options')).toBe('nosniff');
        expect(body).toMatchObject({ city: 'Curitiba', country: 'Brasil', current: { temperature: 22, condition: 'rain' } });
        expect(body.daily).toHaveLength(1);
    });

    it('GET /api/weather?lat&lon should return 200 using the coordinates', async () => {
        weatherProvider.fetchForecast.mockResolvedValue(forecast);
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather?lat=-25.4&lon=-49.2`);

        expect(response.status).toBe(200);
        expect(weatherProvider.fetchForecast).toHaveBeenCalledWith({ latitude: -25.4, longitude: -49.2 });
    });

    it('should return 400 when no search parameter is provided', async () => {
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather`);

        expect(response.status).toBe(400);
    });

    it('should return 400 when the city is blank', async () => {
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather?city=%20%20`);

        expect(response.status).toBe(400);
    });

    it.each(['lat=abc&lon=10', 'lat=91&lon=10', 'lat=10&lon=181', 'lat=10'])(
        'should return 400 for invalid coordinates (%s)',
        async (query) => {
            await startServer();

            const response = await fetch(`${baseUrl}/api/weather?${query}`);

            expect(response.status).toBe(400);
        }
    );

    it('should return 404 when the city does not exist', async () => {
        weatherProvider.findCity.mockResolvedValue(null);
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather?city=Nowhere`);

        expect(response.status).toBe(404);
        expect(await response.json()).toEqual({ message: 'City not found' });
    });

    it('should return 502 when Open-Meteo fails', async () => {
        weatherProvider.findCity.mockRejectedValue(new WeatherProviderError('down'));
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather?city=Recife`);

        expect(response.status).toBe(502);
    });

    it('should return 500 on an unexpected error', async () => {
        weatherProvider.findCity.mockRejectedValue(new Error('boom'));
        await startServer();

        const response = await fetch(`${baseUrl}/api/weather?city=Recife`);

        expect(response.status).toBe(500);
        expect(await response.json()).toEqual({ message: 'Internal server error' });
    });

    it('should return 404 for unknown routes', async () => {
        await startServer();

        const response = await fetch(`${baseUrl}/unknown`);

        expect(response.status).toBe(404);
    });

    it('should return 429 when the rate limit is exceeded', async () => {
        weatherProvider.findCity.mockResolvedValue(null);
        await startServer(new RateLimiter({ maxRequests: 1 }));
        await fetch(`${baseUrl}/api/weather?city=A`);

        const response = await fetch(`${baseUrl}/api/weather?city=A`);

        expect(response.status).toBe(429);
    });
});
