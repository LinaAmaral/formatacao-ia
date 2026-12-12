import { WeatherSummary } from '../types/weather';

const UNKNOWN_WEATHER: WeatherSummary = {
    condition: 'unknown',
    description: 'Condição desconhecida'
};

const WEATHER_BY_CODE: Record<number, WeatherSummary> = {
    0: { condition: 'clear', description: 'Céu limpo' },
    1: { condition: 'clear', description: 'Predominantemente limpo' },
    2: { condition: 'cloudy', description: 'Parcialmente nublado' },
    3: { condition: 'cloudy', description: 'Nublado' },
    45: { condition: 'fog', description: 'Neblina' },
    48: { condition: 'fog', description: 'Neblina com geada' },
    51: { condition: 'rain', description: 'Garoa leve' },
    53: { condition: 'rain', description: 'Garoa moderada' },
    55: { condition: 'rain', description: 'Garoa intensa' },
    56: { condition: 'rain', description: 'Garoa congelante leve' },
    57: { condition: 'rain', description: 'Garoa congelante intensa' },
    61: { condition: 'rain', description: 'Chuva fraca' },
    63: { condition: 'rain', description: 'Chuva moderada' },
    65: { condition: 'rain', description: 'Chuva forte' },
    66: { condition: 'rain', description: 'Chuva congelante leve' },
    67: { condition: 'rain', description: 'Chuva congelante forte' },
    71: { condition: 'snow', description: 'Neve fraca' },
    73: { condition: 'snow', description: 'Neve moderada' },
    75: { condition: 'snow', description: 'Neve forte' },
    77: { condition: 'snow', description: 'Grãos de neve' },
    80: { condition: 'rain', description: 'Pancadas de chuva fracas' },
    81: { condition: 'rain', description: 'Pancadas de chuva moderadas' },
    82: { condition: 'rain', description: 'Pancadas de chuva violentas' },
    85: { condition: 'snow', description: 'Pancadas de neve fracas' },
    86: { condition: 'snow', description: 'Pancadas de neve fortes' },
    95: { condition: 'thunderstorm', description: 'Trovoada' },
    96: { condition: 'thunderstorm', description: 'Trovoada com granizo leve' },
    99: { condition: 'thunderstorm', description: 'Trovoada com granizo forte' }
};

const describeWeatherCode = (weatherCode: number): WeatherSummary =>
    WEATHER_BY_CODE[weatherCode] ?? UNKNOWN_WEATHER;

export default describeWeatherCode;
