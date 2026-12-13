import formatDayMonth from "../lib/format-date";
import type { DailyForecast } from "../types";

interface ForecastListProps {
  days: DailyForecast[];
}

const ForecastList = ({ days }: ForecastListProps) => (
  <section className="rounded-2xl bg-white/90 p-4 shadow-lg">
    <h2 className="mb-2 text-lg font-semibold">Próximos 7 dias</h2>
    <ul className="divide-y divide-slate-200">
      {days.map((day) => (
        <li key={day.date} className="grid grid-cols-2 gap-1 py-2 sm:grid-cols-5">
          <span className="font-medium">{formatDayMonth(day.date)}</span>
          <span>Mín. {Math.round(day.minTemperature)} °C</span>
          <span>Máx. {Math.round(day.maxTemperature)} °C</span>
          <span>Vento {Math.round(day.windSpeed)} km/h</span>
          <span>{day.condition.description}</span>
        </li>
      ))}
    </ul>
  </section>
);

export default ForecastList;
