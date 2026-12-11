import { useEffect, useState } from 'react'
import PostCard from '../components/organisms/PostCard'
import FeedLayout from '../components/templates/FeedLayout'
import { getApiErrorMessage, getPosts, type PostSummary } from '../lib/api'
import { navigate } from '../lib/navigation'
import { getAccessToken } from '../lib/session'

const suggestedTags = ['Front-end', 'React', 'Acessibilidade']

function FeedPage() {
  const [query, setQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>(['Front-end'])
  const [sort, setSort] = useState<'recent' | 'popular'>('recent')
  const [page, setPage] = useState(1)
  const [posts, setPosts] = useState<PostSummary[]>([])
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const filterTags = [...new Set([...suggestedTags, ...selectedTags])]

  useEffect(() => {
    let isCurrent = true
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setErrorMessage('')
      getPosts({
        q: query.trim(),
        tags: selectedTags,
        sort,
        page,
        limit: 12,
        accessToken: getAccessToken(),
      })
        .then((result) => {
          if (!isCurrent) {
            return
          }
          setPosts((current) =>
            page === 1 ? result.items : [...current, ...result.items],
          )
          setHasMore(result.hasMore)
        })
        .catch((error: unknown) => {
          if (isCurrent) {
            setErrorMessage(
              getApiErrorMessage(
                error,
                'Não foi possível carregar as publicações. Tente novamente.',
              ),
            )
          }
        })
        .finally(() => {
          if (isCurrent) {
            setIsLoading(false)
          }
        })
    }, 250)

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [page, query, selectedTags, sort])

  function toggleTag(tag: string) {
    setPage(1)
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((selectedTag) => selectedTag !== tag)
        : [...current, tag],
    )
  }

  function clearFilters() {
    setQuery('')
    setSelectedTags([])
    setPage(1)
  }

  return (
    <FeedLayout
      activePage="feed"
      onPostCreated={(post) => navigate(`/posts/${post.id}`)}
    >
      <div className="flex flex-col gap-7">
        <h1 className="sr-only">Feed de publicações</h1>

        <section aria-label="Busca e filtros" className="flex flex-col gap-4">
          <label className="flex items-center gap-3 rounded bg-panel px-4 py-3 text-foreground-muted focus-within:ring-2 focus-within:ring-accent">
            <svg aria-hidden="true" fill="none" height="22" viewBox="0 0 24 24" width="22">
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
            </svg>
            <span className="sr-only">Buscar publicações</span>
            <input
              aria-label="Digite o que você procura"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              onChange={(event) => {
                setPage(1)
                setQuery(event.target.value)
              }}
              placeholder="Digite o que você procura"
              type="search"
              value={query}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div aria-label="Filtrar por tags" className="flex flex-wrap gap-2">
              {filterTags.map((tag) => {
                const isSelected = selectedTags.includes(tag)
                return (
                  <button
                    aria-pressed={isSelected}
                    className={`rounded px-2 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isSelected
                        ? 'bg-muted text-field-foreground'
                        : 'bg-foreground-muted text-field-foreground hover:bg-accent'
                    }`}
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    type="button"
                  >
                    {tag}
                    {isSelected && <span aria-hidden="true"> ×</span>}
                  </button>
                )
              })}
            </div>
            <button
              className="px-2 py-1 text-xs text-muted underline underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={clearFilters}
              type="button"
            >
              Limpar tudo
            </button>
          </div>
        </section>

        <section aria-label="Publicações" className="flex flex-col gap-6">
          <div
            aria-label="Ordenar publicações"
            className="flex justify-center gap-6"
            role="tablist"
          >
            <button
              aria-selected={sort === 'recent'}
              className={`border-b-2 px-1 pb-1 text-base ${
                sort === 'recent'
                  ? 'border-accent font-semibold text-accent'
                  : 'border-transparent text-muted hover:text-foreground'
              }`}
              onClick={() => {
                setPage(1)
                setSort('recent')
              }}
              role="tab"
              type="button"
            >
              Recentes
            </button>
            <button
              aria-selected={sort === 'popular'}
              className={`border-b-2 px-1 pb-1 text-base ${
                sort === 'popular'
                  ? 'border-accent font-semibold text-accent'
                  : 'border-transparent text-muted hover:text-foreground'
              }`}
              onClick={() => {
                setPage(1)
                setSort('popular')
              }}
              role="tab"
              type="button"
            >
              Populares
            </button>
          </div>

          {errorMessage && (
            <p className="rounded-md border border-red-500/50 px-4 py-3 text-sm text-red-300" role="alert">
              {errorMessage}
            </p>
          )}
          {isLoading && posts.length === 0 && (
            <p className="py-8 text-center text-sm text-muted" role="status">
              Carregando publicações...
            </p>
          )}
          {!isLoading && !errorMessage && posts.length === 0 && (
            <p className="py-8 text-center text-sm text-muted">
              Nenhuma publicação encontrada. Experimente outros termos ou filtros.
            </p>
          )}

          {posts.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
              {posts.map((post) => (
                <PostCard
                  authenticated={Boolean(getAccessToken())}
                  key={post.id}
                  onSelectTag={toggleTag}
                  post={post}
                />
              ))}
            </div>
          )}

          {isLoading && posts.length > 0 && (
            <p className="text-center text-sm text-muted" role="status">
              Atualizando publicações...
            </p>
          )}
          {hasMore && (
            <button
              className="mx-auto rounded-md border border-accent px-5 py-2 text-sm text-accent hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
              disabled={isLoading}
              onClick={() => setPage((current) => current + 1)}
              type="button"
            >
              Carregar mais
            </button>
          )}
        </section>
      </div>
    </FeedLayout>
  )
}

export default FeedPage
