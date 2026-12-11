import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getApiErrorMessage, registerUser } from '../../lib/api'
import { navigate } from '../../lib/navigation'
import RegisterForm from './RegisterForm'

vi.mock('../../lib/api', () => ({
  getApiErrorMessage: vi.fn(),
  registerUser: vi.fn(),
}))
vi.mock('../../lib/navigation', () => ({ navigate: vi.fn() }))

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('RegisterForm', () => {
  it('requires registration details and lets the user toggle remember me', async () => {
    const user = userEvent.setup()
    render(<RegisterForm />)

    const form = screen.getByRole('form', { name: 'Criar cadastro' })
    const name = screen.getByRole('textbox', { name: 'Nome' })
    const email = screen.getByRole('textbox', { name: 'Email' })
    const password = screen.getByLabelText('Senha')
    const remember = screen.getByRole('checkbox', { name: 'Lembrar-me' })

    expect(name).toBeRequired()
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toBeRequired()
    expect(password).toBeRequired()
    expect(password).toHaveAttribute('minlength', '8')
    expect(form).not.toBeValid()
    expect(remember).toBeChecked()
    expect(remember).toHaveClass('h-6', 'w-6')
    expect(
      screen.getByRole('link', { name: /faça seu login/i }),
    ).toHaveAttribute('href', '/login')

    await user.click(remember)

    expect(remember).not.toBeChecked()
  })

  it('creates the account and returns to login with a confirmation', async () => {
    const user = userEvent.setup()
    vi.mocked(registerUser).mockResolvedValue({
      id: 'user-id',
      name: 'Maria Silva',
      email: 'maria@example.com',
    })
    render(<RegisterForm />)

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Maria Silva')
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'maria@example.com')
    await user.type(screen.getByLabelText('Senha'), 'strong-password')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(registerUser).toHaveBeenCalledWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'strong-password',
    })
    expect(navigate).toHaveBeenCalledWith('/login?registered=1')
  })

  it('shows an API error when the account cannot be created', async () => {
    const user = userEvent.setup()
    vi.mocked(registerUser).mockRejectedValue(new Error('Conflict'))
    vi.mocked(getApiErrorMessage).mockReturnValue('Este email já está cadastrado.')
    render(<RegisterForm />)

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Maria Silva')
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'maria@example.com')
    await user.type(screen.getByLabelText('Senha'), 'strong-password')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este email já está cadastrado.',
    )
    expect(navigate).not.toHaveBeenCalled()
  })
})
