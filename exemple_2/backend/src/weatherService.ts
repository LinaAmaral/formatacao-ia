type ConditionCategory = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';

interface ConditionInfo {
    condition: string;
    category: ConditionCategory;
}

interface Location {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
}

interface DailyForecast extends ConditionInfo {
    date: string;
    tempMin: number;
    tempMax: number;
    windSpeed: number;
}

interface WeatherResult {
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    current: {
        temperature: number;
    } & ConditionInfo;
    daily: DailyForecast[];
}

export class UpstreamError extends Error {}

const WEATHER_CODE_MAP: Record<number, ConditionInfo> = {
    0: { condition: 'Céu limpo', category: 'clear' },
    1: { condition: 'Predominantemente limpo', category: 'clear' },
    2: { condition: 'Parcialmente nublado', category: 'cloudy' },
    3: { condition: 'Nublado', category: 'cloudy' },
    45: { condition: 'Névoa', category: 'fog' },
    48: { condition: 'Névoa com geada', category: 'fog' },
    51: { condition: 'Chuvisco leve', category: 'rain' },
    53: { condition: 'Chuvisco moderado', category: 'rain' },
    55: { condition: 'Chuvisco intenso', category: 'rain' },
    56: { condition: 'Chuvisco congelante leve', category: 'snow' },
    57: { condition: 'Chuvisco congelante intenso', category: 'snow' },
    61: { condition: 'Chuva leve', category: 'rain' },
    63: { condition: 'Chuva moderada', category: 'rain' },
    65: { condition: 'Chuva forte', category: 'rain' },
    66: { condition: 'Chuva congelante leve', category: 'snow' },
    67: { condition: 'Chuva congelante forte', category: 'snow' },
    71: { condition: 'Neve leve', category: 'snow' },
    73: { condition: 'Neve moderada', category: 'snow' },
    75: { condition: 'Neve forte', category: 'snow' },
    77: { condition: 'Grãos de neve', category: 'snow' },
    80: { condition: 'Aguaceiros leves', category: 'rain' },
    81: { condition: 'Aguaceiros moderados', category: 'rain' },
    82: { condition: 'Aguaceiros fortes', category: 'rain' },
    85: { condition: 'Aguaceiros de neve leves', category: 'snow' },
    86: { condition: 'Aguaceiros de neve fortes', category: 'snow' },
    95: { condition: 'Trovoada', category: 'storm' },
    96: { condition: 'Trovoada com granizo leve', category: 'storm' },
    99: { condition: 'Trovoada com granizo forte', category: 'storm' },
};

function mapWeatherCode(code: number): ConditionInfo {
    return WEATHER_CODE_MAP[code] ?? { condition: 'Desconhecido', category: 'cloudy' };
}

async function fetchJson(url: string): Promise<any> {
    let response: Response;
    try {
        response = await fetch(url);
    } catch {
        throw new UpstreamError('Falha ao consultar o serviço de clima.');
    }
    if (!response.ok) {
        throw new UpstreamError('Falha ao consultar o serviço de clima.');
    }
    return response.json();
}

export async function geocodeCity(city: string): Promise<Location | null> {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;
    const data = await fetchJson(url);
    const result = data?.results?.[0];
    if (!result) return null;
    return {
        name: result.name,
        country: result.country ?? '',
        latitude: result.latitude,
        longitude: result.longitude,
    };
}

async function fetchForecast(latitude: number, longitude: number): Promise<any> {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,weather_code` +
        `&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,weather_code` +
        `&timezone=auto&forecast_days=7`;
    return fetchJson(url);
}

export async function getWeatherForLocation(location: Location): Promise<WeatherResult> {
    const forecast = await fetchForecast(location.latitude, location.longitude);

    const current = {
        temperature: Math.round(forecast.current.temperature_2m),
        ...mapWeatherCode(forecast.current.weather_code),
    };

    const daily: DailyForecast[] = forecast.daily.time.map((date: string, i: number) => ({
        date,
        tempMin: Math.round(forecast.daily.temperature_2m_min[i]),
        tempMax: Math.round(forecast.daily.temperature_2m_max[i]),
        windSpeed: Math.round(forecast.daily.wind_speed_10m_max[i]),
        ...mapWeatherCode(forecast.daily.weather_code[i]),
    }));

    return {
        city: location.name,
        country: location.country,
        latitude: location.latitude,
        longitude: location.longitude,
        current,
        daily,
    };
}
