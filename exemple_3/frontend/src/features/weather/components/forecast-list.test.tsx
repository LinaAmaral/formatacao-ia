import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { DailyForecast } from '../types'
import ForecastList from './forecast-list'

const days: DailyForecast[] = [
  { date: '2026-12-12', minTemperature: 16.4, maxTemperature: 26.1, windSpeed: 14.4, condition: 'rain', description: 'Garoa moderada' },
  { date: '2026-12-13', minTemperature: 17.9, maxTemperature: 26.5, windSpeed: 12.4, condition: 'clear', description: 'Céu limpo' },
]

describe('ForecastList', () => {
  it('should render one row per day in the given order', () => {
    render(<ForecastList days={days} panelClassName="" />)

    const rows = screen.getAllByRole('row').slice(1)
    expect(rows).toHaveLength(2)
    expect(within(rows[0]).getByText('12/12')).toBeInTheDocument()
    expect(within(rows[1]).getByText('13/12')).toBeInTheDocument()
  })

  it('should show min, max, wind and condition for each day', () => {
    render(<ForecastList days={days} panelClassName="" />)

    const firstRow = screen.getAllByRole('row')[1]
    expect(within(firstRow).getByText('16°C')).toBeInTheDocument()
    expect(within(firstRow).getByText('26°C')).toBeInTheDocument()
    expect(within(firstRow).getByText('14 km/h')).toBeInTheDocument()
    expect(within(firstRow).getByText('Garoa moderada')).toBeInTheDocument()
  })
})
