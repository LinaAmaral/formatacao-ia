import {
  CurrentWeather,
  ForecastList,
  SearchForm,
  getBackgroundClass,
  useGeolocation,
  useWeather,
} from "../features/weather";

const WeatherPage = () => {
  const { state, suggestedCity, searchByCity, suggestByCoordinates } = useWeather();
  useGeolocation(suggestByCoordinates);
  const report = state.status === "success" ? state.report : null;

  return (
    <main
      className={`min-h-screen bg-linear-to-b px-4 py-10 text-slate-900 ${getBackgroundClass(report?.current.condition.category)}`}
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <h1 className="self-center rounded-full bg-white/90 px-6 py-1 text-2xl font-bold">
          Painel de Clima
        </h1>
        <SearchForm
          suggestedCity={suggestedCity}
          isLoading={state.status === "loading"}
          onSearch={searchByCity}
        />
        {state.status === "loading" && (
          <p role="status" className="rounded-lg bg-white/90 p-3 text-center">
            Carregando...
          </p>
        )}
        {state.status === "error" && (
          <p role="alert" className="rounded-lg bg-red-100 p-3 text-center text-red-800">
            {state.message}
          </p>
        )}
        {report && <CurrentWeather report={report} />}
        {report && <ForecastList days={report.forecast} />}
      </div>
    </main>
  );
};

export default WeatherPage;
