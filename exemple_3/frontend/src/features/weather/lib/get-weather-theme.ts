import type { WeatherCondition } from '../types'

export interface WeatherTheme {
  background: string
  text: string
  panel: string
}

const LIGHT_PANEL = 'bg-black/10'
const DARK_PANEL = 'bg-white/10'

const THEMES: Record<WeatherCondition | 'idle', WeatherTheme> = {
  idle: { background: 'from-slate-700 to-slate-900', text: 'text-white', panel: DARK_PANEL },
  clear: { background: 'from-sky-200 via-sky-300 to-blue-400', text: 'text-slate-900', panel: LIGHT_PANEL },
  cloudy: { background: 'from-gray-300 to-gray-500', text: 'text-slate-900', panel: LIGHT_PANEL },
  fog: { background: 'from-slate-300 to-slate-500', text: 'text-slate-900', panel: LIGHT_PANEL },
  rain: { background: 'from-blue-900 to-slate-800', text: 'text-white', panel: DARK_PANEL },
  thunderstorm: { background: 'from-slate-800 to-indigo-950', text: 'text-white', panel: DARK_PANEL },
  snow: { background: 'from-white to-sky-200', text: 'text-slate-900', panel: LIGHT_PANEL },
  unknown: { background: 'from-gray-300 to-gray-500', text: 'text-slate-900', panel: LIGHT_PANEL },
}

const getWeatherTheme = (condition: WeatherCondition | null): WeatherTheme =>
  THEMES[condition ?? 'idle']

export default getWeatherTheme
