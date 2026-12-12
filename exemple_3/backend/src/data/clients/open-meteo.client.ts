import WeatherProviderError from '../../errors/weather-provider-error';
import {
    Coordinates,
    GeocodedCity,
    RawForecast,
    WeatherProvider
} from '../../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const FORECAST_DAYS = 7;
const REQUEST_TIMEOUT_MS = 8000;

interface GeocodingResponse {
    results?: {
        name: string;
        country?: string;
        latitude: number;
        longitude: number;
    }[];
}

interface ForecastResponse {
    timezone: string;
    current: { temperature_2m: number; weather_code: number };
    daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_min: number[];
        temperature_2m_max: number[];
        wind_speed_10m_max: number[];
    };
}

export default class OpenMeteoClient implements WeatherProvider {
    async findCity(name: string): Promise<GeocodedCity | null> {
        const query = new URLSearchParams({
            name,
            count: '1',
            language: 'pt',
            format: 'json'
        });
        const body = await this.requestJson<GeocodingResponse>(`${GEOCODING_URL}?${query}`);
        const [match] = body.results ?? [];
        if (!match) return null;

        return {
            name: match.name,
            country: match.country ?? '',
            latitude: match.latitude,
            longitude: match.longitude
        };
    }

    async fetchForecast({ latitude, longitude }: Coordinates): Promise<RawForecast> {
        const query = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
            current: 'temperature_2m,weather_code',
            daily: 'weather_code,temperature_2m_min,temperature_2m_max,wind_speed_10m_max',
            wind_speed_unit: 'kmh',
            timezone: 'auto',
            forecast_days: String(FORECAST_DAYS)
        });
        const body = await this.requestJson<ForecastResponse>(`${FORECAST_URL}?${query}`);

        return {
            timezone: body.timezone,
            currentTemperature: body.current.temperature_2m,
            currentWeatherCode: body.current.weather_code,
            daily: body.daily.time.map((date, index) => ({
                date,
                weatherCode: body.daily.weather_code[index],
                minTemperature: body.daily.temperature_2m_min[index],
                maxTemperature: body.daily.temperature_2m_max[index],
                windSpeed: body.daily.wind_speed_10m_max[index]
            }))
        };
    }

    private async requestJson<T>(url: string): Promise<T> {
        try {
            const response = await fetch(url, {
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
            });
            if (!response.ok) {
                throw new WeatherProviderError(`Open-Meteo responded with HTTP ${response.status}`);
            }
            return (await response.json()) as T;
        } catch (error) {
            if (error instanceof WeatherProviderError) throw error;
            throw new WeatherProviderError('Open-Meteo is unreachable');
        }
    }
}
