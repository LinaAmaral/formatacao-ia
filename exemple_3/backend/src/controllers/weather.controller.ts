import { ServerResponse } from 'node:http';
import CityNotFoundError from '../errors/city-not-found-error';
import WeatherProviderError from '../errors/weather-provider-error';
import sendJson from '../http/send-json';
import WeatherService from '../services/weather.service';
import { Coordinates } from '../types/weather';

const MAX_CITY_NAME_LENGTH = 100;
const MIN_LATITUDE = -90;
const MAX_LATITUDE = 90;
const MIN_LONGITUDE = -180;
const MAX_LONGITUDE = 180;

type WeatherQuery =
    | { kind: 'city'; city: string }
    | { kind: 'coordinates'; coordinates: Coordinates }
    | { kind: 'invalid'; message: string };

const isWithinRange = (value: number, min: number, max: number): boolean =>
    Number.isFinite(value) && value >= min && value <= max;

const parseCityQuery = (rawCity: string): WeatherQuery => {
    const city = rawCity.trim();
    if (!city) return { kind: 'invalid', message: 'Query parameter "city" must not be empty' };
    if (city.length > MAX_CITY_NAME_LENGTH) {
        return { kind: 'invalid', message: `Query parameter "city" must have at most ${MAX_CITY_NAME_LENGTH} characters` };
    }
    return { kind: 'city', city };
};

const parseCoordinatesQuery = (rawLatitude: string | null, rawLongitude: string | null): WeatherQuery => {
    const isMissing = !rawLatitude || !rawLongitude;
    if (isMissing) return { kind: 'invalid', message: 'Provide the query parameter "city" or both "lat" and "lon"' };

    const latitude = Number(rawLatitude);
    const longitude = Number(rawLongitude);
    const isValid =
        isWithinRange(latitude, MIN_LATITUDE, MAX_LATITUDE) &&
        isWithinRange(longitude, MIN_LONGITUDE, MAX_LONGITUDE);
    if (!isValid) return { kind: 'invalid', message: 'Query parameters "lat" and "lon" must be valid coordinates' };

    return { kind: 'coordinates', coordinates: { latitude, longitude } };
};

const parseWeatherQuery = (params: URLSearchParams): WeatherQuery => {
    const rawCity = params.get('city');
    if (rawCity !== null) return parseCityQuery(rawCity);
    return parseCoordinatesQuery(params.get('lat'), params.get('lon'));
};

export default class WeatherController {
    constructor(private readonly weatherService: WeatherService) {}

    async getWeather(url: URL, res: ServerResponse): Promise<void> {
        const query = parseWeatherQuery(url.searchParams);
        if (query.kind === 'invalid') {
            sendJson(res, 400, { message: query.message });
            return;
        }

        try {
            const report =
                query.kind === 'city'
                    ? await this.weatherService.getWeatherByCity(query.city)
                    : await this.weatherService.getWeatherByCoordinates(query.coordinates);
            sendJson(res, 200, report);
        } catch (error) {
            this.sendFailure(res, error);
        }
    }

    private sendFailure(res: ServerResponse, error: unknown): void {
        if (error instanceof CityNotFoundError) {
            sendJson(res, 404, { message: 'City not found' });
            return;
        }
        if (error instanceof WeatherProviderError) {
            console.error(error.message);
            sendJson(res, 502, { message: 'Weather provider is unavailable' });
            return;
        }
        throw error;
    }
}
