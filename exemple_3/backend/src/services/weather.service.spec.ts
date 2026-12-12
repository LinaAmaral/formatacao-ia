import { beforeEach, describe, expect, it, vi } from 'vitest';
import CityNotFoundError from '../errors/city-not-found-error';
import WeatherProviderError from '../errors/weather-provider-error';
import { RawForecast } from '../types/weather';
import WeatherService from './weather.service';

const forecast: RawForecast = {
    timezone: 'America/Sao_Paulo',
    currentTemperature: 25.4,
    currentWeatherCode: 0,
    daily: [
        { date: '2026-12-12', weatherCode: 0, minTemperature: 18, maxTemperature: 28, windSpeed: 12 },
        { date: '2026-12-13', weatherCode: 63, minTemperature: 17, maxTemperature: 24, windSpeed: 20 }
    ]
};

const weatherProvider = {
    findCity: vi.fn(),
    fetchForecast: vi.fn()
};

describe('WeatherService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should return the report for a city found by name', async () => {
        weatherProvider.findCity.mockResolvedValue({
            name: 'São Paulo',
            country: 'Brasil',
            latitude: -23.5,
            longitude: -46.6
        });
        weatherProvider.fetchForecast.mockResolvedValue(forecast);
        const service = new WeatherService(weatherProvider);

        const report = await service.getWeatherByCity('São Paulo');

        expect(weatherProvider.fetchForecast).toHaveBeenCalledWith({ latitude: -23.5, longitude: -46.6 });
        expect(report).toMatchObject({
            city: 'São Paulo',
            country: 'Brasil',
            latitude: -23.5,
            longitude: -46.6,
            timezone: 'America/Sao_Paulo',
            current: { temperature: 25.4, condition: 'clear', description: 'Céu limpo' }
        });
    });

    it('should keep the daily forecast order with condition for each day', async () => {
        weatherProvider.findCity.mockResolvedValue({ name: 'A', country: 'B', latitude: 1, longitude: 2 });
        weatherProvider.fetchForecast.mockResolvedValue(forecast);
        const service = new WeatherService(weatherProvider);

        const report = await service.getWeatherByCity('A');

        expect(report.daily).toEqual([
            { date: '2026-12-12', minTemperature: 18, maxTemperature: 28, windSpeed: 12, condition: 'clear', description: 'Céu limpo' },
            { date: '2026-12-13', minTemperature: 17, maxTemperature: 24, windSpeed: 20, condition: 'rain', description: 'Chuva moderada' }
        ]);
    });

    it('should return the report for coordinates without city information', async () => {
        weatherProvider.fetchForecast.mockResolvedValue(forecast);
        const service = new WeatherService(weatherProvider);

        const report = await service.getWeatherByCoordinates({ latitude: 10, longitude: 20 });

        expect(weatherProvider.findCity).not.toHaveBeenCalled();
        expect(report).toMatchObject({ city: null, country: null, latitude: 10, longitude: 20 });
    });

    it('should throw when the city is not found', async () => {
        weatherProvider.findCity.mockResolvedValue(null);
        const service = new WeatherService(weatherProvider);

        await expect(service.getWeatherByCity('Nowhere')).rejects.toThrow(CityNotFoundError);
        expect(weatherProvider.fetchForecast).not.toHaveBeenCalled();
    });

    it('should propagate provider failures', async () => {
        weatherProvider.fetchForecast.mockRejectedValue(new WeatherProviderError('down'));
        const service = new WeatherService(weatherProvider);

        await expect(
            service.getWeatherByCoordinates({ latitude: 1, longitude: 1 })
        ).rejects.toThrow(WeatherProviderError);
    });
});
