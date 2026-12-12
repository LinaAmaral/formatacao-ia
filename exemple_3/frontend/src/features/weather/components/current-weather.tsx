import type { WeatherReport } from '../types'

interface CurrentWeatherProps {
  report: WeatherReport
  panelClassName: string
}

const FALLBACK_LOCATION_NAME = 'Sua localização'

const CurrentWeather = ({ report, panelClassName }: CurrentWeatherProps) => {
  const locationName = report.city ?? FALLBACK_LOCATION_NAME
  const subtitle = report.country ? `${locationName}, ${report.country}` : locationName

  return (
    <section aria-label="Clima atual" className={`rounded-2xl p-6 text-center ${panelClassName}`}>
      <h2 className="text-xl font-medium">{subtitle}</h2>
      <p className="mt-2 text-7xl font-light">{Math.round(report.current.temperature)}°C</p>
      <p className="mt-2 text-lg">{report.current.description}</p>
    </section>
  )
}

export default CurrentWeather
