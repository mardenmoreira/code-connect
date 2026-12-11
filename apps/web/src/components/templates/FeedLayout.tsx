import { useState, type FormEvent, type ReactNode } from 'react'
import {
  createPost,
  getApiErrorMessage,
  isUnauthorizedApiError,
  type CreatePostPayload,
  type Post,
} from '../../lib/api'
import { navigate } from '../../lib/navigation'
import { clearAccessToken, getAccessToken } from '../../lib/session'

type FeedLayoutProps = {
  activePage: 'feed' | 'detail'
  children: ReactNode
  onPostCreated: (post: Post) => void
}

const initialPost: CreatePostPayload = {
  title: '',
  content: '',
  thumbnailUrl: '',
  tags: [],
}

function FeedLayout({
  activePage,
  children,
  onPostCreated,
}: FeedLayoutProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(getAccessToken()),
  )
  const [isPublishOpen, setIsPublishOpen] = useState(false)
  const [draft, setDraft] = useState(initialPost)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [publishError, setPublishError] = useState('')

  function handlePublishClick() {
    if (!getAccessToken()) {
      navigate('/login')
      return
    }
    setPublishError('')
    setIsPublishOpen(true)
  }

  function handleLogout() {
    clearAccessToken()
    setIsAuthenticated(false)
    navigate('/login')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const accessToken = getAccessToken()
    if (!accessToken) {
      setIsAuthenticated(false)
      navigate('/login')
      return
    }

    setIsSubmitting(true)
    setPublishError('')
    try {
      const post = await createPost(
        {
          ...draft,
          thumbnailUrl: draft.thumbnailUrl?.trim() || undefined,
          tags: draft.tags
            .flatMap((tag) => tag.split(','))
            .map((tag) => tag.trim())
            .filter(Boolean),
        },
        accessToken,
      )
      setIsPublishOpen(false)
      setDraft(initialPost)
      onPostCreated(post)
    } catch (error: unknown) {
      if (isUnauthorizedApiError(error)) {
        clearAccessToken()
        setIsAuthenticated(false)
        navigate('/login')
      }
      setPublishError(
        getApiErrorMessage(error, 'Não foi possível publicar o post.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-page text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1280px] flex-col gap-4 px-4 py-4 md:flex-row md:gap-6 md:px-6 md:py-8 lg:gap-7 lg:py-14">
        <aside className="h-fit w-full shrink-0 rounded-lg bg-panel px-4 py-5 md:sticky md:top-8 md:w-40 md:px-3 md:py-8 lg:w-44 lg:px-4">
          <div className="flex items-center justify-between gap-4 md:flex-col md:justify-start md:gap-12">
            <a
              aria-label="Code Connect — feed"
              className="relative block h-10 w-[127px] shrink-0 overflow-hidden"
              href="/feed"
              onClick={(event) => {
                event.preventDefault()
                navigate('/feed')
              }}
            >
              <img
                alt=""
                aria-hidden="true"
                className="absolute left-0 top-[14px]"
                src="/register-logo-mark-left.svg"
              />
              <img
                alt=""
                aria-hidden="true"
                className="absolute left-[12px] top-[6px]"
                src="/register-logo-mark-top.svg"
              />
              <img
                alt=""
                aria-hidden="true"
                className="absolute left-[34px] top-0"
                src="/register-logo-type.svg"
              />
            </a>

            <button
              className="rounded-lg border border-accent px-3 py-2 text-sm text-accent transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:w-full md:py-2.5"
              onClick={handlePublishClick}
              type="button"
            >
              Publicar
            </button>
          </div>

          <nav aria-label="Navegação principal" className="mt-5 md:mt-10">
            <ul className="flex items-center justify-around gap-2 md:flex-col md:gap-6">
              <li>
                <a
                  aria-current={activePage === 'feed' ? 'page' : undefined}
                  className={`flex flex-col items-center gap-1 px-2 py-2 text-xs transition-colors hover:text-accent md:text-sm ${
                    activePage === 'feed' ? 'text-foreground' : 'text-muted'
                  }`}
                  href="/feed"
                  onClick={(event) => {
                    event.preventDefault()
                    navigate('/feed')
                  }}
                >
                  <svg aria-hidden="true" fill="none" height="22" viewBox="0 0 24 24" width="22">
                    <path d="M6 3h12v18H6zM9 7h6M9 11h6M9 15h4" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                  Feed
                </a>
              </li>
              <li>
                <a
                  className="flex flex-col items-center gap-1 px-2 py-2 text-xs text-muted transition-colors hover:text-accent md:text-sm"
                  href="/dashboard"
                  onClick={(event) => {
                    event.preventDefault()
                    navigate('/dashboard')
                  }}
                >
                  <svg aria-hidden="true" fill="none" height="22" viewBox="0 0 24 24" width="22">
                    <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
                    <path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                  Perfil
                </a>
              </li>
              <li>
                {isAuthenticated ? (
                  <button
                    className="flex flex-col items-center gap-1 px-2 py-2 text-xs text-muted transition-colors hover:text-accent md:text-sm"
                    onClick={handleLogout}
                    type="button"
                  >
                    <svg aria-hidden="true" fill="none" height="22" viewBox="0 0 24 24" width="22">
                      <path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                    </svg>
                    Sair
                  </button>
                ) : (
                  <a
                    className="flex flex-col items-center gap-1 px-2 py-2 text-xs text-muted transition-colors hover:text-accent md:text-sm"
                    href="/login"
                    onClick={(event) => {
                      event.preventDefault()
                      navigate('/login')
                    }}
                  >
                    <svg aria-hidden="true" fill="none" height="22" viewBox="0 0 24 24" width="22">
                      <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h11" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                    </svg>
                    Entrar
                  </a>
                )}
              </li>
            </ul>
          </nav>
        </aside>

        <main className="min-w-0 flex-1 py-2 md:py-6">{children}</main>
      </div>

      {isPublishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              setIsPublishOpen(false)
            }
          }}
        >
          <section
            aria-labelledby="publish-title"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-panel p-6 shadow-2xl"
            role="dialog"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-foreground-strong" id="publish-title">
                Criar publicação
              </h2>
              <button
                aria-label="Fechar publicação"
                className="rounded px-2 py-1 text-muted hover:text-foreground"
                disabled={isSubmitting}
                onClick={() => setIsPublishOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-2 text-sm">
                Título
                <input
                  className="rounded-md bg-page px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  maxLength={120}
                  minLength={3}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, title: event.target.value }))
                  }
                  required
                  value={draft.title}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm">
                Conteúdo
                <textarea
                  className="min-h-36 resize-y rounded-md bg-page px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  maxLength={10000}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, content: event.target.value }))
                  }
                  required
                  value={draft.content}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm">
                Tags
                <input
                  className="rounded-md bg-page px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      tags: [event.target.value],
                    }))
                  }
                  placeholder="React, Front-end"
                  value={draft.tags.join(', ')}
                />
              </label>
              <label className="flex flex-col gap-2 text-sm">
                URL da imagem (opcional)
                <input
                  className="rounded-md bg-page px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  maxLength={2048}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      thumbnailUrl: event.target.value,
                    }))
                  }
                  type="url"
                  value={draft.thumbnailUrl}
                />
              </label>
              {publishError && (
                <p className="text-sm text-red-400" role="alert">
                  {publishError}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <button
                  className="rounded-md px-4 py-2 text-sm text-muted hover:text-foreground"
                  disabled={isSubmitting}
                  onClick={() => setIsPublishOpen(false)}
                  type="button"
                >
                  Cancelar
                </button>
                <button
                  className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? 'Publicando...' : 'Publicar'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default FeedLayout
