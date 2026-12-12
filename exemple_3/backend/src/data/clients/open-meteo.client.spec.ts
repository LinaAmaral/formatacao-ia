import { afterEach, describe, expect, it, vi } from 'vitest';
import WeatherProviderError from '../../errors/weather-provider-error';
import OpenMeteoClient from './open-meteo.client';

const mockFetchJson = (body: unknown, status = 200) =>
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify(body), { status })
    );

describe('OpenMeteoClient (external API mocked)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should return the first geocoding match', async () => {
        const fetchSpy = mockFetchJson({
            results: [{ name: 'Recife', country: 'Brasil', latitude: -8.05, longitude: -34.9 }]
        });

        const city = await new OpenMeteoClient().findCity('Recife');

        expect(city).toEqual({ name: 'Recife', country: 'Brasil', latitude: -8.05, longitude: -34.9 });
        expect(String(fetchSpy.mock.calls[0][0])).toContain('geocoding-api.open-meteo.com/v1/search?name=Recife');
    });

    it('should return null when geocoding has no results', async () => {
        mockFetchJson({});

        const city = await new OpenMeteoClient().findCity('Nowhere');

        expect(city).toBeNull();
    });

    it('should map the forecast response to camelCase fields', async () => {
        const fetchSpy = mockFetchJson({
            timezone: 'America/Recife',
            current: { temperature_2m: 30, weather_code: 2 },
            daily: {
                time: ['2026-12-12', '2026-12-13'],
                weather_code: [2, 61],
                temperature_2m_min: [24, 23],
                temperature_2m_max: [31, 29],
                wind_speed_10m_max: [15, 22]
            }
        });

        const forecast = await new OpenMeteoClient().fetchForecast({ latitude: -8.05, longitude: -34.9 });

        expect(forecast.currentTemperature).toBe(30);
        expect(forecast.daily[1]).toEqual({
            date: '2026-12-13',
            weatherCode: 61,
            minTemperature: 23,
            maxTemperature: 29,
            windSpeed: 22
        });
        expect(String(fetchSpy.mock.calls[0][0])).toContain('forecast_days=7');
    });

    it('should throw a provider error on a non-ok response', async () => {
        mockFetchJson({}, 500);

        await expect(new OpenMeteoClient().findCity('Recife')).rejects.toThrow(WeatherProviderError);
    });

    it('should throw a provider error when the network fails', async () => {
        vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('network down'));

        await expect(
            new OpenMeteoClient().fetchForecast({ latitude: 0, longitude: 0 })
        ).rejects.toThrow(WeatherProviderError);
    });
});
