import { useCallback, useRef, useState } from 'react'
import { fetchWeatherByCity, fetchWeatherByCoordinates, WeatherRequestError } from '../api/fetch-weather'
import getBrowserPosition from '../lib/get-browser-position'
import type { WeatherReport } from '../types'

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error'

interface WeatherState {
  status: WeatherStatus
  report: WeatherReport | null
  errorMessage: string | null
}

const INITIAL_STATE: WeatherState = { status: 'idle', report: null, errorMessage: null }
const LOADING_STATE: WeatherState = { status: 'loading', report: null, errorMessage: null }
const DEFAULT_ERROR_MESSAGE = 'Não foi possível obter o clima agora. Tente novamente.'

const toErrorMessage = (error: unknown): string =>
  error instanceof WeatherRequestError ? error.message : DEFAULT_ERROR_MESSAGE

const useWeather = () => {
  const [state, setState] = useState<WeatherState>(INITIAL_STATE)
  const latestRequestId = useRef(0)

  const startRequest = useCallback((): number => {
    latestRequestId.current += 1
    return latestRequestId.current
  }, [])

  const isLatestRequest = useCallback(
    (requestId: number): boolean => requestId === latestRequestId.current,
    [],
  )

  const searchByCity = useCallback(
    async (city: string): Promise<void> => {
      const requestId = startRequest()
      setState(LOADING_STATE)
      try {
        const report = await fetchWeatherByCity(city)
        if (!isLatestRequest(requestId)) return
        setState({ status: 'success', report, errorMessage: null })
      } catch (error) {
        if (!isLatestRequest(requestId)) return
        setState({ status: 'error', report: null, errorMessage: toErrorMessage(error) })
      }
    },
    [startRequest, isLatestRequest],
  )

  const searchByBrowserLocation = useCallback(async (): Promise<void> => {
    const requestId = startRequest()
    try {
      const coordinates = await getBrowserPosition()
      if (!isLatestRequest(requestId)) return
      setState(LOADING_STATE)
      const report = await fetchWeatherByCoordinates(coordinates)
      if (!isLatestRequest(requestId)) return
      setState({ status: 'success', report, errorMessage: null })
    } catch {
      if (!isLatestRequest(requestId)) return
      setState(INITIAL_STATE)
    }
  }, [startRequest, isLatestRequest])

  return { ...state, searchByCity, searchByBrowserLocation }
}

export default useWeather
