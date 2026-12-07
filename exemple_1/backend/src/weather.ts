const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export interface GeocodeResult {
    name: string;
    country: string | null;
    latitude: number;
    longitude: number;
}

export interface CurrentWeather {
    temperature: number;
    apparentTemperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
    description: string;
    time: string;
}

export interface WeatherResult {
    city: string | null;
    country: string | null;
    latitude: number;
    longitude: number;
    current: CurrentWeather;
}

const WEATHER_DESCRIPTIONS: Record<number, string> = {
    0: 'Céu limpo',
    1: 'Principalmente limpo',
    2: 'Parcialmente nublado',
    3: 'Nublado',
    45: 'Nevoeiro',
    48: 'Nevoeiro com geada',
    51: 'Chuvisco leve',
    53: 'Chuvisco moderado',
    55: 'Chuvisco intenso',
    56: 'Chuvisco congelante leve',
    57: 'Chuvisco congelante intenso',
    61: 'Chuva leve',
    63: 'Chuva moderada',
    65: 'Chuva forte',
    66: 'Chuva congelante leve',
    67: 'Chuva congelante forte',
    71: 'Neve leve',
    73: 'Neve moderada',
    75: 'Neve forte',
    77: 'Grãos de neve',
    80: 'Aguaceiros leves',
    81: 'Aguaceiros moderados',
    82: 'Aguaceiros violentos',
    85: 'Aguaceiros de neve leves',
    86: 'Aguaceiros de neve fortes',
    95: 'Trovoada',
    96: 'Trovoada com granizo leve',
    99: 'Trovoada com granizo forte',
};

export function getWeatherDescription(code: number): string {
    return WEATHER_DESCRIPTIONS[code] ?? 'Condição desconhecida';
}

interface GeocodingApiResponse {
    results?: Array<{
        name: string;
        country?: string;
        latitude: number;
        longitude: number;
    }>;
}

interface ForecastApiResponse {
    current: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        weather_code: number;
        time: string;
    };
}

export async function geocodeCity(city: string): Promise<GeocodeResult | null> {
    const params = new URLSearchParams({
        name: city,
        count: '1',
        language: 'pt',
        format: 'json',
    });

    const response = await fetch(`${GEOCODING_URL}?${params.toString()}`);
    if (!response.ok) {
        throw new Error('Falha ao consultar o serviço de geocodificação.');
    }

    const data = (await response.json()) as GeocodingApiResponse;
    const result = data.results?.[0];
    if (!result) {
        return null;
    }

    return {
        name: result.name,
        country: result.country ?? null,
        latitude: result.latitude,
        longitude: result.longitude,
    };
}

export async function fetchCurrentWeather(latitude: number, longitude: number): Promise<CurrentWeather> {
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
        timezone: 'auto',
    });

    const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
    if (!response.ok) {
        throw new Error('Falha ao consultar o serviço de previsão do tempo.');
    }

    const data = (await response.json()) as ForecastApiResponse;
    const current = data.current;

    return {
        temperature: current.temperature_2m,
        apparentTemperature: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        weatherCode: current.weather_code,
        description: getWeatherDescription(current.weather_code),
        time: current.time,
    };
}
