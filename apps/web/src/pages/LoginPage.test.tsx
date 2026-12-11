import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LoginPage from './LoginPage'

describe('LoginPage', () => {
  it('renders the login content and supplied public assets', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: 'Login' })).toBeVisible()
    const banner = screen.getByRole('img', {
      name: /profissional em um ambiente/i,
    })
    expect(banner.querySelector('source')).toHaveAttribute(
      'srcset',
      expect.stringContaining('/banner-login.webp'),
    )
    expect(screen.getByText('GitHub')).toBeVisible()
    expect(screen.getByText('Gmail')).toBeVisible()
    expect(
      screen.getByRole('link', { name: /crie seu cadastro/i }),
    ).toHaveAttribute('href', '/register')
  })
})
