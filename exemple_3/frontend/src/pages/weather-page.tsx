import { useEffect } from 'react'
import CurrentWeather from '../features/weather/components/current-weather'
import ForecastList from '../features/weather/components/forecast-list'
import WeatherSearchForm from '../features/weather/components/weather-search-form'
import useWeather from '../features/weather/hooks/use-weather'
import getWeatherTheme from '../features/weather/lib/get-weather-theme'

const WeatherPage = () => {
  const { status, report, errorMessage, searchByCity, searchByBrowserLocation } = useWeather()

  useEffect(() => {
    void searchByBrowserLocation()
  }, [searchByBrowserLocation])

  const theme = getWeatherTheme(report?.current.condition ?? null)
  const isLoading = status === 'loading'

  return (
    <main className={`min-h-screen bg-linear-to-br px-4 py-10 transition-colors ${theme.background} ${theme.text}`}>
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <h1 className="text-center text-3xl font-semibold">Painel de Clima</h1>
        <WeatherSearchForm onSearch={searchByCity} isLoading={isLoading} />
        {isLoading && <p role="status" className="text-center">Carregando clima...</p>}
        {errorMessage && <p role="alert" className={`rounded-lg p-3 text-center ${theme.panel}`}>{errorMessage}</p>}
        {report && (
          <>
            <CurrentWeather report={report} panelClassName={theme.panel} />
            <ForecastList days={report.daily} panelClassName={theme.panel} />
          </>
        )}
      </div>
    </main>
  )
}

export default WeatherPage
