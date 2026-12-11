import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getApiErrorMessage, loginUser } from '../../lib/api'
import { navigate } from '../../lib/navigation'
import { getAccessToken } from '../../lib/session'
import LoginForm from './LoginForm'

vi.mock('../../lib/api', () => ({
  getApiErrorMessage: vi.fn(),
  loginUser: vi.fn(),
}))
vi.mock('../../lib/navigation', () => ({ navigate: vi.fn() }))

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('LoginForm', () => {
  it('requires credentials and lets the user toggle remember me', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    const form = screen.getByRole('form', { name: 'Entrar' })
    const email = screen.getByRole('textbox', { name: 'Email' })
    const password = screen.getByLabelText('Senha')
    const remember = screen.getByRole('checkbox', { name: 'Lembrar-me' })

    expect(email).toBeRequired()
    expect(email).toHaveAttribute('type', 'email')
    expect(password).toBeRequired()
    expect(form).not.toBeValid()
    expect(remember).toBeChecked()
    expect(remember).toHaveClass('h-6', 'w-6')

    await user.click(remember)

    expect(remember).not.toBeChecked()
  })

  it('submits credentials, remembers the session, and opens the dashboard', async () => {
    const user = userEvent.setup()
    vi.mocked(loginUser).mockResolvedValue({ accessToken: 'access-token' })
    render(<LoginForm />)

    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'maria@example.com')
    await user.type(screen.getByLabelText('Senha'), 'strong-password')
    await user.click(screen.getByRole('button', { name: /login/i }))

    expect(loginUser).toHaveBeenCalledWith({
      email: 'maria@example.com',
      password: 'strong-password',
    })
    expect(getAccessToken()).toBe('access-token')
    expect(localStorage.getItem('code-connect-access-token')).toBe('access-token')
    expect(navigate).toHaveBeenCalledWith('/dashboard')
  })

  it('keeps the session only for the current browser session when remember me is unchecked', async () => {
    const user = userEvent.setup()
    vi.mocked(loginUser).mockResolvedValue({ accessToken: 'access-token' })
    render(<LoginForm />)

    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'maria@example.com')
    await user.type(screen.getByLabelText('Senha'), 'strong-password')
    await user.click(screen.getByRole('checkbox', { name: 'Lembrar-me' }))
    await user.click(screen.getByRole('button', { name: /login/i }))

    expect(localStorage.getItem('code-connect-access-token')).toBeNull()
    expect(sessionStorage.getItem('code-connect-access-token')).toBe('access-token')
  })

  it('shows the API error when login fails', async () => {
    const user = userEvent.setup()
    vi.mocked(loginUser).mockRejectedValue(new Error('Unauthorized'))
    vi.mocked(getApiErrorMessage).mockReturnValue('Email ou senha inválidos.')
    render(<LoginForm />)

    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'maria@example.com')
    await user.type(screen.getByLabelText('Senha'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: /login/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email ou senha inválidos.',
    )
    expect(navigate).not.toHaveBeenCalled()
  })
})
