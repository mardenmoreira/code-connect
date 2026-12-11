import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RegisterPage from './RegisterPage'

describe('RegisterPage', () => {
  it('renders the registration form and existing public assets', () => {
    render(<RegisterPage />)

    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeVisible()
    const banner = screen.getByRole('img', {
      name: /profissional em um ambiente/i,
    })
    expect(banner.querySelector('source')).toHaveAttribute(
      'srcset',
      expect.stringContaining('/banner-register-image.webp'),
    )
    expect(screen.getByText('GitHub')).toBeVisible()
    expect(screen.getByText('Gmail')).toBeVisible()
  })
})
