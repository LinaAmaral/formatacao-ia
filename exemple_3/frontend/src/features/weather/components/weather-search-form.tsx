import { useState, type FormEvent } from 'react'

interface WeatherSearchFormProps {
  onSearch: (city: string) => void
  isLoading: boolean
}

const WeatherSearchForm = ({ onSearch, isLoading }: WeatherSearchFormProps) => {
  const [city, setCity] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedCity = city.trim()
    if (!trimmedCity) return
    onSearch(trimmedCity)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        aria-label="Cidade"
        placeholder="Digite o nome da cidade"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        maxLength={100}
        className="min-w-0 flex-1 rounded-lg bg-white/80 px-4 py-2 text-slate-900 placeholder:text-slate-500 focus:outline-2 focus:outline-offset-2 focus:outline-white"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="rounded-lg bg-slate-900 px-5 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-60"
      >
        Buscar
      </button>
    </form>
  )
}

export default WeatherSearchForm
