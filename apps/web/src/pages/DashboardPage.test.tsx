import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getApiErrorMessage,
  getCurrentUser,
  isUnauthorizedApiError,
} from '../lib/api'
import { navigate } from '../lib/navigation'
import DashboardPage from './DashboardPage'

vi.mock('../lib/api', () => ({
  getApiErrorMessage: vi.fn(),
  getCurrentUser: vi.fn(),
  isUnauthorizedApiError: vi.fn(),
}))
vi.mock('../lib/navigation', () => ({ navigate: vi.fn() }))

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('DashboardPage', () => {
  it('loads the signed-in user and clears the session on logout', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem('code-connect-access-token', 'access-token')
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: 'user-id',
      name: 'Maria Silva',
      email: 'maria@example.com',
    })
    render(<DashboardPage />)

    expect(await screen.findByText('Maria Silva')).toBeVisible()
    expect(screen.getByText('maria@example.com')).toBeVisible()
    expect(getCurrentUser).toHaveBeenCalledWith('access-token')

    await user.click(screen.getByRole('button', { name: 'Sair' }))

    expect(sessionStorage.getItem('code-connect-access-token')).toBeNull()
    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('redirects to login when there is no access token', () => {
    render(<DashboardPage />)

    expect(navigate).toHaveBeenCalledWith('/login')
    expect(getCurrentUser).not.toHaveBeenCalled()
  })

  it('shows an error when the current user cannot be loaded', async () => {
    sessionStorage.setItem('code-connect-access-token', 'invalid-token')
    vi.mocked(getCurrentUser).mockRejectedValue(new Error('Request failed'))
    vi.mocked(getApiErrorMessage).mockReturnValue('Falha ao carregar o perfil.')
    render(<DashboardPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Falha ao carregar o perfil.',
    )
  })

  it('clears an expired session and prompts the user to sign in again', async () => {
    sessionStorage.setItem('code-connect-access-token', 'expired-token')
    vi.mocked(getCurrentUser).mockRejectedValue(new Error('Unauthorized'))
    vi.mocked(isUnauthorizedApiError).mockReturnValue(true)
    vi.mocked(getApiErrorMessage).mockImplementation((_error, fallback) => fallback)
    render(<DashboardPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sua sessão expirou. Faça login novamente.',
    )
    expect(sessionStorage.getItem('code-connect-access-token')).toBeNull()
  })
})
