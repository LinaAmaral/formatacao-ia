import type { WeatherReport } from "../types";

interface CurrentWeatherProps {
  report: WeatherReport;
}

const CurrentWeather = ({ report }: CurrentWeatherProps) => {
  const place = [report.city ?? "Sua localização", report.country].filter(Boolean).join(", ");

  return (
    <section aria-label="Clima atual" className="rounded-2xl bg-white/90 p-6 text-center shadow-lg">
      <h2 className="text-xl font-semibold">{place}</h2>
      <p className="text-6xl font-bold">{Math.round(report.current.temperature)} °C</p>
      <p className="text-lg">{report.current.condition.description}</p>
    </section>
  );
};

export default CurrentWeather;
