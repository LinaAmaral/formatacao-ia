import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { WeatherReport } from '../types'
import CurrentWeather from './current-weather'

const report: WeatherReport = {
  city: 'Curitiba',
  country: 'Brasil',
  latitude: -25.4,
  longitude: -49.2,
  timezone: 'America/Sao_Paulo',
  current: { temperature: 21.6, condition: 'rain', description: 'Chuva fraca' },
  daily: [],
}

describe('CurrentWeather', () => {
  it('should show the city, rounded temperature and condition', () => {
    render(<CurrentWeather report={report} panelClassName="" />)

    expect(screen.getByText('Curitiba, Brasil')).toBeInTheDocument()
    expect(screen.getByText('22°C')).toBeInTheDocument()
    expect(screen.getByText('Chuva fraca')).toBeInTheDocument()
  })

  it('should show a fallback name when the city is unknown', () => {
    render(<CurrentWeather report={{ ...report, city: null, country: null }} panelClassName="" />)

    expect(screen.getByText('Sua localização')).toBeInTheDocument()
  })
})
