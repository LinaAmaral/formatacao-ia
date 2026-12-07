export async function fetchWeather(params) {
  const search = new URLSearchParams(params).toString();
  const response = await fetch(`/api/weather?${search}`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível buscar o clima.');
  }

  if (!data.current || !Array.isArray(data.daily)) {
    throw new Error('Resposta inesperada do servidor.');
  }

  return data;
}
