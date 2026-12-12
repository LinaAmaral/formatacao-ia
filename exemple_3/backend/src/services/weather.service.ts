import CityNotFoundError from '../errors/city-not-found-error';
import {
    Coordinates,
    RawForecast,
    WeatherProvider,
    WeatherReport
} from '../types/weather';
import describeWeatherCode from './describe-weather-code';

interface ReportInput {
    city: string | null;
    country: string | null;
    coordinates: Coordinates;
    forecast: RawForecast;
}

export default class WeatherService {
    constructor(private readonly weatherProvider: WeatherProvider) {}

    async getWeatherByCity(cityName: string): Promise<WeatherReport> {
        const city = await this.weatherProvider.findCity(cityName);
        if (!city) throw new CityNotFoundError(cityName);

        const forecast = await this.weatherProvider.fetchForecast({
            latitude: city.latitude,
            longitude: city.longitude
        });
        return this.buildReport({
            city: city.name,
            country: city.country,
            coordinates: { latitude: city.latitude, longitude: city.longitude },
            forecast
        });
    }

    async getWeatherByCoordinates(coordinates: Coordinates): Promise<WeatherReport> {
        const forecast = await this.weatherProvider.fetchForecast(coordinates);
        return this.buildReport({ city: null, country: null, coordinates, forecast });
    }

    private buildReport({ city, country, coordinates, forecast }: ReportInput): WeatherReport {
        return {
            city,
            country,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            timezone: forecast.timezone,
            current: {
                temperature: forecast.currentTemperature,
                ...describeWeatherCode(forecast.currentWeatherCode)
            },
            daily: forecast.daily.map((day) => ({
                date: day.date,
                minTemperature: day.minTemperature,
                maxTemperature: day.maxTemperature,
                windSpeed: day.windSpeed,
                ...describeWeatherCode(day.weatherCode)
            }))
        };
    }
}
