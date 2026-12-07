import { useCallback, useEffect, useState } from 'react'
import './WeatherPanel.css'

async function requestWeather(params) {
  const query = new URLSearchParams(params).toString()
  const response = await fetch(`/api/weather?${query}`)
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível obter o clima.')
  }
  return data
}

function WeatherPanel() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState(null)

  const loadWeather = useCallback(async (params) => {
    setLoading(true)
    setError(null)
    try {
      const data = await requestWeather(params)
      setWeather(data)
      if (data.city) setCity(data.city)
    } catch (err) {
      setError(err.message)
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!city.trim()) return
    loadWeather({ city: city.trim() })
  }

  const handleUseLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocalização não é suportada pelo seu navegador.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        loadWeather({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })
      },
      () => {
        setLocating(false)
        setError('Não foi possível obter sua localização. Digite uma cidade.')
      },
    )
  }, [loadWeather])

  useEffect(() => {
    const timer = setTimeout(handleUseLocation, 0)
    return () => clearTimeout(timer)
  }, [handleUseLocation])

  return (
    <section className="weather-panel">
      <h1>Painel de Clima</h1>

      <form className="weather-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Digite uma cidade"
          aria-label="Cidade"
        />
        <button type="submit" className="counter" disabled={loading}>
          Buscar
        </button>
        <button
          type="button"
          className="counter"
          onClick={handleUseLocation}
          disabled={locating}
        >
          {locating ? 'Localizando...' : 'Usar minha localização'}
        </button>
      </form>

      {loading && <p className="weather-status">Carregando...</p>}
      {error && <p className="weather-status weather-error">{error}</p>}

      {weather && !loading && (
        <div className="weather-card">
          <h2>
            {weather.city ?? 'Sua localização'}
            {weather.country ? `, ${weather.country}` : ''}
          </h2>
          <p className="weather-temp">{Math.round(weather.current.temperature)}°C</p>
          <p className="weather-desc">{weather.current.description}</p>
          <ul className="weather-details">
            <li>Sensação: {Math.round(weather.current.apparentTemperature)}°C</li>
            <li>Umidade: {weather.current.humidity}%</li>
            <li>Vento: {Math.round(weather.current.windSpeed)} km/h</li>
          </ul>
        </div>
      )}
    </section>
  )
}

export default WeatherPanel
