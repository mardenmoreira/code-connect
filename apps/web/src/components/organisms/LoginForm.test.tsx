import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import LoginForm from './LoginForm'

describe('LoginForm', () => {
  it('requires credentials and lets the user toggle remember me', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    const form = screen.getByRole('form', { name: 'Entrar' })
    const username = screen.getByRole('textbox', { name: 'Email ou usuário' })
    const password = screen.getByLabelText('Senha')
    const remember = screen.getByRole('checkbox', { name: 'Lembrar-me' })

    expect(username).toBeRequired()
    expect(password).toBeRequired()
    expect(form).not.toBeValid()
    expect(remember).toBeChecked()

    await user.click(remember)

    expect(remember).not.toBeChecked()
  })
})
