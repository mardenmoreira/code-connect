import axios from 'axios'

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = LoginPayload & {
  name: string
}

export type PublicUser = {
  id: string
  name: string
  email: string
}

export type PostComment = {
  id: string
  content: string
  createdAt: string
  author: {
    id: string
    name: string
  }
}

export type PostSummary = {
  id: string
  title: string
  content: string
  thumbnailUrl: string | null
  tags: string[]
  createdAt: string
  author: {
    id: string
    name: string
  }
  likeCount: number
  commentCount: number
  likedByMe: boolean
}

export type Post = PostSummary & {
  comments: PostComment[]
}

export type PostFeed = {
  items: PostSummary[]
  page: number
  hasMore: boolean
}

export type CreatePostPayload = {
  title: string
  content: string
  thumbnailUrl?: string
  tags: string[]
}

type LoginResponse = {
  accessToken: string
}

type ApiErrorResponse = {
  message?: string | string[]
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
})

export async function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', payload)
  return data
}

export async function registerUser(payload: RegisterPayload): Promise<PublicUser> {
  const { data } = await apiClient.post<PublicUser>('/users', payload)
  return data
}

export async function getCurrentUser(accessToken: string): Promise<PublicUser> {
  const { data } = await apiClient.get<PublicUser>('/users/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return data
}

export async function getPosts(options: {
  q?: string
  tags?: string[]
  sort?: 'recent' | 'popular'
  page?: number
  limit?: number
  accessToken?: string | null
}): Promise<PostFeed> {
  const { accessToken, tags, ...params } = options
  const { data } = await apiClient.get<PostFeed>('/posts', {
    params: { ...params, tags: tags?.join(',') },
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  })
  return data
}

export async function getPost(
  postId: string,
  accessToken?: string | null,
): Promise<Post> {
  const { data } = await apiClient.get<Post>(`/posts/${postId}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  })
  return data
}

export async function createPost(
  payload: CreatePostPayload,
  accessToken: string,
): Promise<Post> {
  const { data } = await apiClient.post<Post>('/posts', payload, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return data
}

export async function setPostLiked(
  postId: string,
  accessToken: string,
  liked: boolean,
): Promise<void> {
  const url = `/posts/${postId}/likes`
  const config = { headers: { Authorization: `Bearer ${accessToken}` } }
  if (liked) {
    await apiClient.post(url, undefined, config)
  } else {
    await apiClient.delete(url, config)
  }
}

export async function addPostComment(
  postId: string,
  content: string,
  accessToken: string,
): Promise<Post> {
  const { data } = await apiClient.post<Post>(
    `/posts/${postId}/comments`,
    { content },
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )
  return data
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback
  }

  if (isUnauthorizedApiError(error)) {
    return fallback
  }
  if (error.response?.status === 409) {
    return 'Este email já está cadastrado.'
  }

  const message = error.response?.data?.message
  if (Array.isArray(message)) {
    return message.join(' ')
  }
  return typeof message === 'string' ? message : fallback
}

export function isUnauthorizedApiError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401
}
