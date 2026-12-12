export type WeatherCondition =
    | 'clear'
    | 'cloudy'
    | 'fog'
    | 'rain'
    | 'snow'
    | 'thunderstorm'
    | 'unknown';

export interface WeatherSummary {
    condition: WeatherCondition;
    description: string;
}

export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface GeocodedCity extends Coordinates {
    name: string;
    country: string;
}

export interface RawDailyForecast {
    date: string;
    weatherCode: number;
    minTemperature: number;
    maxTemperature: number;
    windSpeed: number;
}

export interface RawForecast {
    timezone: string;
    currentTemperature: number;
    currentWeatherCode: number;
    daily: RawDailyForecast[];
}

export interface WeatherProvider {
    findCity(name: string): Promise<GeocodedCity | null>;
    fetchForecast(coordinates: Coordinates): Promise<RawForecast>;
}

export interface CurrentWeather extends WeatherSummary {
    temperature: number;
}

export interface DailyForecast extends WeatherSummary {
    date: string;
    minTemperature: number;
    maxTemperature: number;
    windSpeed: number;
}

export interface WeatherReport {
    city: string | null;
    country: string | null;
    latitude: number;
    longitude: number;
    timezone: string;
    current: CurrentWeather;
    daily: DailyForecast[];
}
