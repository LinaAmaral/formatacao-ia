export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'thunderstorm'
  | 'unknown'

export interface Coordinates {
  latitude: number
  longitude: number
}

export interface CurrentWeather {
  temperature: number
  condition: WeatherCondition
  description: string
}

export interface DailyForecast {
  date: string
  minTemperature: number
  maxTemperature: number
  windSpeed: number
  condition: WeatherCondition
  description: string
}

export interface WeatherReport {
  city: string | null
  country: string | null
  latitude: number
  longitude: number
  timezone: string
  current: CurrentWeather
  daily: DailyForecast[]
}
