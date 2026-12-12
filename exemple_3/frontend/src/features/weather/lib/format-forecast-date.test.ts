import { describe, expect, it } from 'vitest'
import formatForecastDate from './format-forecast-date'

describe('formatForecastDate', () => {
  it('should format an ISO date as day/month', () => {
    expect(formatForecastDate('2026-12-05')).toBe('05/12')
  })
})
