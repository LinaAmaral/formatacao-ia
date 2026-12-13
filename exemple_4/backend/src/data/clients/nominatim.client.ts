import type { Coordinates, Place } from "../../types/weather.js";

const REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const USER_AGENT = "weather-panel/1.0";
const REQUEST_TIMEOUT_MS = 5000;
const MIN_INTERVAL_MS = 1000;
const MAX_CACHED_PLACES = 500;
const COORDINATE_PRECISION = 2;
const CITY_ZOOM = "10";

interface ReverseResponse {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    country?: string;
  };
}

const requestPlace = async (latitude: string, longitude: string): Promise<Place | null> => {
  const url = new URL(REVERSE_URL);
  url.search = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    format: "jsonv2",
    zoom: CITY_ZOOM,
    "accept-language": "pt-BR",
  }).toString();
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { address } = (await response.json()) as ReverseResponse;
  const city = address?.city ?? address?.town ?? address?.village ?? address?.municipality;
  if (!city) return null;
  return { city, country: address?.country ?? "" };
};

export const createReverseGeocoder = () => {
  const cache = new Map<string, Promise<Place | null>>();
  let lastRequestAt = Number.NEGATIVE_INFINITY;

  return async ({ latitude, longitude }: Coordinates): Promise<Place | null> => {
    const roundedLatitude = latitude.toFixed(COORDINATE_PRECISION);
    const roundedLongitude = longitude.toFixed(COORDINATE_PRECISION);
    const key = `${roundedLatitude},${roundedLongitude}`;
    const cached = cache.get(key);
    if (cached) return cached;
    if (Date.now() - lastRequestAt < MIN_INTERVAL_MS) return null;
    lastRequestAt = Date.now();
    if (cache.size >= MAX_CACHED_PLACES) cache.clear();
    const request = requestPlace(roundedLatitude, roundedLongitude).catch((error: unknown) => {
      console.error(error);
      cache.delete(key);
      return null;
    });
    cache.set(key, request);
    return request;
  };
};
