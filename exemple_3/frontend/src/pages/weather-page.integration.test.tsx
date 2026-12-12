import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import WeatherPage from './weather-page'

const report = (city: string | null, condition: string) => ({
  city,
  country: 'Brasil',
  latitude: 0,
  longitude: 0,
  timezone: 'UTC',
  current: { temperature: 20, condition, description: 'Descrição atual' },
  daily: Array.from({ length: 7 }, (_, index) => ({
    date: `2026-12-${String(12 + index).padStart(2, '0')}`,
    minTemperature: 10,
    maxTemperature: 20,
    windSpeed: 5,
    condition,
    description: 'Dia',
  })),
})

const setGeolocation = (geolocation: unknown) =>
  Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true })

describe('WeatherPage (integration, backend mocked)', () => {
  beforeEach(() => {
    setGeolocation(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should show current weather, 7 days and the themed background after a search', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(report('Curitiba', 'rain'))))
    const { container } = render(<WeatherPage />)

    await userEvent.type(screen.getByLabelText('Cidade'), 'Curitiba')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('Curitiba, Brasil')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(8)
    expect(container.querySelector('main')?.className).toContain('from-blue-900')
  })

  it('should show an error message when the city is not found', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 404 }))
    render(<WeatherPage />)

    await userEvent.type(screen.getByLabelText('Cidade'), 'Nowhere')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Cidade não encontrada')
    expect(screen.getByLabelText('Cidade')).toBeInTheDocument()
  })

  it('should show an error message when the request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'))
    render(<WeatherPage />)

    await userEvent.type(screen.getByLabelText('Cidade'), 'Recife')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })

  it('should show the loading feedback while searching', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => undefined))
    render(<WeatherPage />)

    await userEvent.type(screen.getByLabelText('Cidade'), 'Recife')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Carregando')
  })

  it('should load the weather of the user location when permission is granted', async () => {
    setGeolocation({
      getCurrentPosition: (onSuccess: (position: unknown) => void) =>
        onSuccess({ coords: { latitude: -25.4, longitude: -49.2 } }),
    })
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(report(null, 'clear'))))

    render(<WeatherPage />)

    expect(await screen.findByText('Sua localização, Brasil')).toBeInTheDocument()
    expect(String(fetchSpy.mock.calls[0][0])).toBe('/api/weather?lat=-25.4&lon=-49.2')
  })

  it('should stay usable when geolocation permission is denied', async () => {
    setGeolocation({
      getCurrentPosition: (_onSuccess: unknown, onError: (error: unknown) => void) => onError(new Error('denied')),
    })
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(<WeatherPage />)

    await waitFor(() => expect(screen.getByLabelText('Cidade')).toBeEnabled())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('should stay usable when geolocation is not supported', () => {
    render(<WeatherPage />)

    expect(screen.getByLabelText('Cidade')).toBeEnabled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
