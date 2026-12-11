import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCurrentUser } from './lib/api'
import App from './App'

vi.mock('./lib/api', () => ({
  getApiErrorMessage: vi.fn(),
  getCurrentUser: vi.fn(),
  isUnauthorizedApiError: vi.fn(),
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  createPost: vi.fn(),
  getPost: vi.fn(),
  getPosts: vi.fn().mockResolvedValue({ items: [], page: 1, hasMore: false }),
  setPostLiked: vi.fn(),
}))

afterEach(() => {
  window.history.replaceState({}, '', '/')
  localStorage.clear()
  sessionStorage.clear()
})

describe('App', () => {
  it('renders the registration page at /register', async () => {
    window.history.replaceState({}, '', '/register')
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Cadastro' })).toBeVisible()
  })

  it('shows the registration confirmation after returning to login', async () => {
    window.history.replaceState({}, '', '/login?registered=1')
    render(<App />)

    expect(
      await screen.findByText('Cadastro realizado com sucesso. Faça login para continuar.'),
    ).toBeVisible()
  })

  it('renders the authenticated dashboard route', async () => {
    window.history.replaceState({}, '', '/dashboard')
    sessionStorage.setItem('code-connect-access-token', 'access-token')
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: 'user-id',
      name: 'Maria Silva',
      email: 'maria@example.com',
    })
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeVisible()
    expect(await screen.findByText('maria@example.com')).toBeVisible()
  })

  it('renders the public feed route without a session', async () => {
    window.history.replaceState({}, '', '/')
    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Feed de publicações' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Entrar' })).toBeVisible()
  })
})
