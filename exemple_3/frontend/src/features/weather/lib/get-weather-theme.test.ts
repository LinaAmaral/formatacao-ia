import { describe, expect, it } from 'vitest'
import getWeatherTheme from './get-weather-theme'

describe('getWeatherTheme', () => {
  it('should use a blue gradient for clear sky', () => {
    expect(getWeatherTheme('clear').background).toContain('sky')
  })

  it('should use a gray gradient for cloudy weather', () => {
    expect(getWeatherTheme('cloudy').background).toContain('gray')
  })

  it('should use a dark blue gradient for rain', () => {
    expect(getWeatherTheme('rain').background).toContain('blue-900')
  })

  it('should use a white gradient for snow', () => {
    expect(getWeatherTheme('snow').background).toContain('white')
  })

  it('should use the idle gradient when there is no condition', () => {
    expect(getWeatherTheme(null).background).toContain('slate-700')
  })
})
