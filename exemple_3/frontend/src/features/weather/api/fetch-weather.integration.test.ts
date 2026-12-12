import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchWeatherByCity, fetchWeatherByCoordinates, WeatherRequestError } from './fetch-weather'

const mockResponse = (body: unknown, status = 200) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status }))

describe('fetch-weather (backend mocked)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should request the backend by city', async () => {
    const fetchSpy = mockResponse({ city: 'Recife' })

    const report = await fetchWeatherByCity('São Paulo')

    expect(report).toEqual({ city: 'Recife' })
    expect(String(fetchSpy.mock.calls[0][0])).toBe('/api/weather?city=S%C3%A3o+Paulo')
  })

  it('should request the backend by coordinates', async () => {
    const fetchSpy = mockResponse({})

    await fetchWeatherByCoordinates({ latitude: -8.1, longitude: -34.9 })

    expect(String(fetchSpy.mock.calls[0][0])).toBe('/api/weather?lat=-8.1&lon=-34.9')
  })

  it('should throw a not found message on 404', async () => {
    mockResponse({}, 404)

    await expect(fetchWeatherByCity('x')).rejects.toThrow('Cidade não encontrada')
  })

  it('should throw a generic message on other failures', async () => {
    mockResponse({}, 502)

    await expect(fetchWeatherByCity('x')).rejects.toThrow(WeatherRequestError)
  })

  it('should throw a connection message when the network fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'))

    await expect(fetchWeatherByCity('x')).rejects.toThrow('conectar ao servidor')
  })
})
