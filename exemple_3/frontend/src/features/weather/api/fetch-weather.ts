import type { Coordinates, WeatherReport } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const HTTP_NOT_FOUND = 404

export class WeatherRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WeatherRequestError'
  }
}

const sendRequest = async (query: URLSearchParams): Promise<Response> => {
  try {
    return await fetch(`${API_BASE_URL}/api/weather?${query}`)
  } catch {
    throw new WeatherRequestError('Não foi possível conectar ao servidor. Tente novamente.')
  }
}

const requestWeather = async (query: URLSearchParams): Promise<WeatherReport> => {
  const response = await sendRequest(query)
  if (response.status === HTTP_NOT_FOUND) {
    throw new WeatherRequestError('Cidade não encontrada. Verifique o nome e tente novamente.')
  }
  if (!response.ok) {
    throw new WeatherRequestError('Não foi possível obter o clima agora. Tente novamente mais tarde.')
  }
  return (await response.json()) as WeatherReport
}

export const fetchWeatherByCity = (city: string): Promise<WeatherReport> =>
  requestWeather(new URLSearchParams({ city }))

export const fetchWeatherByCoordinates = ({ latitude, longitude }: Coordinates): Promise<WeatherReport> =>
  requestWeather(new URLSearchParams({ lat: String(latitude), lon: String(longitude) }))
