import formatForecastDate from '../lib/format-forecast-date'
import type { DailyForecast } from '../types'

interface ForecastListProps {
  days: DailyForecast[]
  panelClassName: string
}

const ForecastList = ({ days, panelClassName }: ForecastListProps) => (
  <section aria-label="Previsão dos próximos 7 dias" className={`overflow-x-auto rounded-2xl p-4 ${panelClassName}`}>
    <table className="w-full text-left text-sm">
      <thead>
        <tr>
          <th className="px-2 py-2">Data</th>
          <th className="px-2 py-2">Mín.</th>
          <th className="px-2 py-2">Máx.</th>
          <th className="px-2 py-2">Vento</th>
          <th className="px-2 py-2">Condição</th>
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day.date} className="border-t border-current/20">
            <td className="px-2 py-2">{formatForecastDate(day.date)}</td>
            <td className="px-2 py-2">{Math.round(day.minTemperature)}°C</td>
            <td className="px-2 py-2">{Math.round(day.maxTemperature)}°C</td>
            <td className="px-2 py-2">{Math.round(day.windSpeed)} km/h</td>
            <td className="px-2 py-2">{day.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
)

export default ForecastList
