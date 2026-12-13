import type { WeatherQuery, WeatherReport } from "../types";

const FALLBACK_MESSAGE = "Não foi possível buscar o clima. Tente novamente.";

const toSearchParams = (query: WeatherQuery): URLSearchParams => {
  if ("city" in query) return new URLSearchParams({ city: query.city });
  return new URLSearchParams({ lat: String(query.latitude), lon: String(query.longitude) });
};

const readErrorMessage = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { message?: string };
    return body.message ?? FALLBACK_MESSAGE;
  } catch {
    return FALLBACK_MESSAGE;
  }
};

const getWeather = async (query: WeatherQuery): Promise<WeatherReport> => {
  let response: Response;
  try {
    response = await fetch(`/api/weather?${toSearchParams(query)}`);
  } catch (error) {
    throw new Error(FALLBACK_MESSAGE, { cause: error });
  }
  if (!response.ok) throw new Error(await readErrorMessage(response));
  return (await response.json()) as WeatherReport;
};

export default getWeather;
