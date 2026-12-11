import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPost, getPosts, setPostLiked } from '../lib/api'
import FeedPage from './FeedPage'

vi.mock('../lib/api', () => ({
  addPostComment: vi.fn(),
  createPost: vi.fn(),
  getApiErrorMessage: vi.fn((_error: unknown, fallback: string) => fallback),
  getPost: vi.fn(),
  getPosts: vi.fn(),
  isUnauthorizedApiError: vi.fn(() => false),
  setPostLiked: vi.fn(),
}))

const samplePost = {
  id: 'post-id',
  title: 'Como compor interfaces React',
  content: 'Uma publicação de exemplo para a comunidade.',
  thumbnailUrl: null,
  tags: ['React'],
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'author-id', name: 'Júlio Costa' },
  likeCount: 2,
  commentCount: 1,
  likedByMe: false,
}

beforeEach(() => {
  vi.clearAllMocks()
  window.history.replaceState({}, '', '/feed')
  localStorage.clear()
  sessionStorage.clear()
  vi.mocked(getPosts).mockResolvedValue({
    items: [samplePost],
    page: 1,
    hasMore: false,
  })
  vi.mocked(createPost).mockResolvedValue({ ...samplePost, comments: [] })
  vi.mocked(setPostLiked).mockResolvedValue()
})

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('FeedPage', () => {
  it('lets guests browse posts and sends like attempts to login', async () => {
    const user = userEvent.setup()
    render(<FeedPage />)

    expect(await screen.findByText(samplePost.title)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Entrar' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Curtir publicação' }))

    expect(window.location.pathname).toBe('/login')
    expect(setPostLiked).not.toHaveBeenCalled()
  })

  it('sends search terms to the backend', async () => {
    const user = userEvent.setup()
    render(<FeedPage />)
    await screen.findByText(samplePost.title)
    await user.type(
      screen.getByRole('searchbox', { name: 'Digite o que você procura' }),
      'React acessível',
    )

    await waitFor(() => {
      expect(getPosts).toHaveBeenLastCalledWith(
        expect.objectContaining({ q: 'React acessível' }),
      )
    })
  })

  it('publishes from the modal for an authenticated user', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem('code-connect-access-token', 'access-token')
    render(<FeedPage />)

    await user.click(screen.getByRole('button', { name: 'Publicar' }))
    await user.type(screen.getByLabelText('Título'), 'Nova publicação')
    await user.type(
      screen.getByLabelText('Conteúdo'),
      'Conteúdo completo da publicação.',
    )
    await user.type(screen.getByLabelText('Tags'), 'React, Front-end')
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Publicar',
      }),
    )

    await waitFor(() => {
      expect(createPost).toHaveBeenCalledWith(
        {
          title: 'Nova publicação',
          content: 'Conteúdo completo da publicação.',
          thumbnailUrl: undefined,
          tags: ['React', 'Front-end'],
        },
        'access-token',
      )
    })
    expect(window.location.pathname).toBe('/posts/post-id')
  })
})
