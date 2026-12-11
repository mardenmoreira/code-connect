import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addPostComment, getPost } from '../lib/api'
import PostDetailPage from './PostDetailPage'

vi.mock('../lib/api', () => ({
  addPostComment: vi.fn(),
  createPost: vi.fn(),
  getApiErrorMessage: vi.fn((_error: unknown, fallback: string) => fallback),
  getPost: vi.fn(),
  getPosts: vi.fn(),
  isUnauthorizedApiError: vi.fn(() => false),
  setPostLiked: vi.fn(),
}))

const post = {
  id: 'post-id',
  title: 'Publicação de demonstração',
  content: 'Conteúdo completo do post.',
  thumbnailUrl: null,
  tags: ['React'],
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'author-id', name: 'Júlio Costa' },
  likeCount: 2,
  commentCount: 1,
  likedByMe: false,
  comments: [
    {
      id: 'comment-id',
      content: 'Bom conteúdo!',
      createdAt: '2026-01-02T00:00:00.000Z',
      author: { id: 'commenter-id', name: 'Marina Alves' },
    },
  ],
}

beforeEach(() => {
  vi.clearAllMocks()
  window.history.replaceState({}, '', '/posts/post-id')
  localStorage.clear()
  sessionStorage.clear()
  vi.mocked(getPost).mockResolvedValue(post)
  vi.mocked(addPostComment).mockResolvedValue({
    ...post,
    commentCount: 2,
    comments: [...post.comments, {
      id: 'new-comment',
      content: 'Meu comentário.',
      createdAt: '2026-01-03T00:00:00.000Z',
      author: { id: 'current-user', name: 'Maria Silva' },
    }],
  })
})

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('PostDetailPage', () => {
  it('shows post details and comments to guests with a login prompt', async () => {
    render(<PostDetailPage postId="post-id" />)

    expect(await screen.findByRole('heading', { name: post.title })).toBeVisible()
    expect(screen.getByText('Bom conteúdo!')).toBeVisible()
    expect(screen.getByText(/Entre na sua conta/)).toBeVisible()
    expect(
      screen.getByRole('img', {
        name: `Imagem de capa indisponível: ${post.title}`,
      }),
    ).toBeVisible()
  })

  it('allows authenticated users to add comments', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem('code-connect-access-token', 'access-token')
    render(<PostDetailPage postId="post-id" />)

    await screen.findByRole('heading', { name: post.title })
    await user.type(
      screen.getByRole('textbox', { name: 'Escreva um comentário' }),
      'Meu comentário.',
    )
    await user.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(addPostComment).toHaveBeenCalledWith(
      'post-id',
      'Meu comentário.',
      'access-token',
    )
    expect(await screen.findByText('Meu comentário.')).toBeVisible()
  })
})
