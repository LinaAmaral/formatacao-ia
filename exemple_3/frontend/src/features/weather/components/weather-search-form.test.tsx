import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import WeatherSearchForm from './weather-search-form'

describe('WeatherSearchForm', () => {
  it('should call onSearch with the trimmed city when submitted', async () => {
    const onSearch = vi.fn()
    render(<WeatherSearchForm onSearch={onSearch} isLoading={false} />)

    await userEvent.type(screen.getByLabelText('Cidade'), '  Curitiba  ')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSearch).toHaveBeenCalledWith('Curitiba')
  })

  it('should not call onSearch when the city is blank', async () => {
    const onSearch = vi.fn()
    render(<WeatherSearchForm onSearch={onSearch} isLoading={false} />)

    await userEvent.type(screen.getByLabelText('Cidade'), '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSearch).not.toHaveBeenCalled()
  })

  it('should disable the button while loading', () => {
    render(<WeatherSearchForm onSearch={vi.fn()} isLoading />)

    expect(screen.getByRole('button', { name: 'Buscar' })).toBeDisabled()
  })
})
