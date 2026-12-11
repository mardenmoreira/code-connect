import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LoginPage from './LoginPage'

describe('LoginPage', () => {
  it('renders the login content and supplied public assets', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: 'Login' })).toBeVisible()
    expect(
      screen
        .getByRole('img', { name: /profissional em um ambiente/i })
        .getAttribute('style'),
    ).toContain('/banner-login.png')
    expect(screen.getByText('GitHub')).toBeVisible()
    expect(screen.getByText('Gmail')).toBeVisible()
    expect(
      screen.getByRole('link', { name: /crie seu cadastro/i }),
    ).toHaveAttribute('href', '/register')
  })
})
