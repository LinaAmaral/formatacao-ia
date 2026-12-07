import { useEffect, useState } from 'react'
import { fetchWeather } from './weatherApi'
import './App.css'

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return `${WEEKDAYS[date.getDay()]} ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`
}

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadWeather(params) {
    setLoading(true)
    setError('')
    try {
      const data = await fetchWeather(params)
      setWeather(data)
    } catch (err) {
      setError(err.message)
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        loadWeather({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })
      },
      () => {
        // Permissão negada ou falha: usuário segue com a busca manual.
      },
      { timeout: 8000 }
    )
  }, [])

  function handleSubmit(event) {
    event.preventDefault()
    if (!city.trim()) return
    loadWeather({ city: city.trim() })
  }

  const category = weather?.current?.category ?? 'default'

  return (
    <div className={`weather-app gradient-${category}`}>
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Digite uma cidade"
          aria-label="Nome da cidade"
        />
        <button type="submit" disabled={loading}>
          Buscar
        </button>
      </form>

      {loading && <p className="status">Carregando...</p>}
      {error && !loading && <p className="status status-error">{error}</p>}

      {weather && !loading && !error && (
        <>
          <section className="current">
            <h1>
              {weather.city}
              {weather.country ? `, ${weather.country}` : ''}
            </h1>
            <p className="temperature">{weather.current.temperature}°C</p>
            <p className="condition">{weather.current.condition}</p>
          </section>

          <section className="forecast">
            <h2>Próximos 7 dias</h2>
            <ul>
              {weather.daily.map((day) => (
                <li key={day.date} className="forecast-item">
                  <span className="forecast-date">{formatDate(day.date)}</span>
                  <span className="forecast-condition">{day.condition}</span>
                  <span className="forecast-temps">
                    {day.tempMin}° / {day.tempMax}°
                  </span>
                  <span className="forecast-wind">{day.windSpeed} km/h</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}

export default App
