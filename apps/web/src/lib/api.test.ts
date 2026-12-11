import { beforeEach, describe, expect, it, vi } from 'vitest'

const { get, post } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ get, post })),
    isAxiosError: vi.fn(),
  },
}))

import { apiClient, getCurrentUser, loginUser, registerUser } from './api'

describe('API client', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uses the auth and user endpoints with their expected payloads', async () => {
    post
      .mockResolvedValueOnce({ data: { accessToken: 'access-token' } })
      .mockResolvedValueOnce({
        data: {
          id: 'user-id',
          name: 'Maria Silva',
          email: 'maria@example.com',
        },
      })

    await expect(
      loginUser({ email: 'maria@example.com', password: 'strong-password' }),
    ).resolves.toEqual({ accessToken: 'access-token' })
    await expect(
      registerUser({
        name: 'Maria Silva',
        email: 'maria@example.com',
        password: 'strong-password',
      }),
    ).resolves.toEqual({
      id: 'user-id',
      name: 'Maria Silva',
      email: 'maria@example.com',
    })

    expect(apiClient.post).toHaveBeenNthCalledWith(1, '/auth/login', {
      email: 'maria@example.com',
      password: 'strong-password',
    })
    expect(apiClient.post).toHaveBeenNthCalledWith(2, '/users', {
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'strong-password',
    })
  })

  it('requests the current user with a bearer token', async () => {
    get.mockResolvedValue({
      data: {
        id: 'user-id',
        name: 'Maria Silva',
        email: 'maria@example.com',
      },
    })

    await getCurrentUser('access-token')

    expect(apiClient.get).toHaveBeenCalledWith('/users/me', {
      headers: { Authorization: 'Bearer access-token' },
    })
  })
})
