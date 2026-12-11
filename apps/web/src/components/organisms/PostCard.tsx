import { useState } from 'react'
import {
  getApiErrorMessage,
  isUnauthorizedApiError,
  setPostLiked,
  type PostSummary,
} from '../../lib/api'
import { navigate } from '../../lib/navigation'
import { clearAccessToken, getAccessToken } from '../../lib/session'
import PostThumbnail from '../atoms/PostThumbnail'

type PostCardProps = {
  authenticated: boolean
  detail?: boolean
  onSelectTag?: (tag: string) => void
  post: PostSummary
}

function PostCard({
  authenticated,
  detail = false,
  onSelectTag,
  post,
}: PostCardProps) {
  const [likeState, setLikeState] = useState({
    postId: post.id,
    liked: post.likedByMe,
    likeCount: post.likeCount,
  })
  const [isSavingLike, setIsSavingLike] = useState(false)
  const [actionMessage, setActionMessage] = useState('')
  const isSamePost = likeState.postId === post.id
  const liked = isSamePost ? likeState.liked : post.likedByMe
  const likeCount = isSamePost ? likeState.likeCount : post.likeCount

  async function handleLike() {
    const accessToken = getAccessToken()
    if (!authenticated || !accessToken) {
      navigate('/login')
      return
    }

    const nextLiked = !liked
    setIsSavingLike(true)
    setActionMessage('')
    try {
      await setPostLiked(post.id, accessToken, nextLiked)
      setLikeState({
        postId: post.id,
        liked: nextLiked,
        likeCount: likeCount + (nextLiked ? 1 : -1),
      })
    } catch (error: unknown) {
      if (isUnauthorizedApiError(error)) {
        clearAccessToken()
        navigate('/login')
      }
      setActionMessage(
        getApiErrorMessage(error, 'Não foi possível atualizar a curtida.'),
      )
    } finally {
      setIsSavingLike(false)
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/posts/${post.id}`,
      )
      setActionMessage('Link do post copiado.')
    } catch {
      setActionMessage('Não foi possível copiar o link do post.')
    }
  }

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg bg-panel">
      {detail ? (
        <div className="flex h-72 items-center bg-muted p-3 sm:p-6">
          <PostThumbnail src={post.thumbnailUrl} title={post.title} />
        </div>
      ) : (
        <a
          aria-label={`Abrir publicação: ${post.title}`}
          className="flex h-60 items-center bg-muted p-3 sm:p-6"
          href={`/posts/${post.id}`}
          onClick={(event) => {
            event.preventDefault()
            navigate(`/posts/${post.id}`)
          }}
        >
          <PostThumbnail src={post.thumbnailUrl} title={post.title} />
        </a>
      )}

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          {detail ? (
            <h1 className="text-xl font-semibold leading-7 text-foreground-strong">
              {post.title}
            </h1>
          ) : (
            <a
              className="line-clamp-2 text-lg font-semibold leading-7 text-foreground-strong hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              href={`/posts/${post.id}`}
              onClick={(event) => {
                event.preventDefault()
                navigate(`/posts/${post.id}`)
              }}
            >
              {post.title}
            </a>
          )}
          <p
            className={`text-sm leading-5 text-foreground-muted ${
              detail ? 'whitespace-pre-wrap' : 'line-clamp-3'
            }`}
          >
            {post.content}
          </p>
        </div>

        {post.tags.length > 0 && (
          <ul aria-label="Tags da publicação" className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                {onSelectTag ? (
                  <button
                    className="rounded bg-muted px-2 py-1 text-xs text-field-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    onClick={() => onSelectTag(tag)}
                    type="button"
                  >
                    {tag}
                  </button>
                ) : (
                  <span className="rounded bg-muted px-2 py-1 text-xs text-field-foreground">
                    {tag}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 text-xs text-muted">
          <div className="flex items-center gap-4">
            <button
              aria-label={liked ? 'Remover curtida' : 'Curtir publicação'}
              aria-pressed={liked}
              className="flex flex-col items-center gap-1 hover:text-accent disabled:opacity-60"
              disabled={isSavingLike}
              onClick={handleLike}
              type="button"
            >
              <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
                <path
                  d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
              <span>{likeCount}</span>
            </button>
            <button
              aria-label="Compartilhar publicação"
              className="flex flex-col items-center gap-1 hover:text-accent"
              onClick={handleShare}
              type="button"
            >
              <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
                <path d="m8 12 8-5M8 12l8 5" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="6" cy="12" r="2" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="18" cy="5" r="2" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="18" cy="19" r="2" stroke="currentColor" strokeWidth="1.7" />
              </svg>
              <span aria-hidden="true">&nbsp;</span>
            </button>
            <a
              aria-label={`Ver ${post.commentCount} comentários`}
              className="flex flex-col items-center gap-1 hover:text-accent"
              href={`/posts/${post.id}#comments`}
              onClick={(event) => {
                event.preventDefault()
                navigate(`/posts/${post.id}#comments`)
              }}
            >
              <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
                <path
                  d="M4 5.5h16v12H9l-5 3v-15Z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
              <span>{post.commentCount}</span>
            </a>
          </div>

          <div className="flex items-center gap-2 text-right">
            <img
              alt=""
              className="h-7 w-7 rounded-full object-cover"
              height="28"
              src="/post-thumbnails/author-avatar.png"
              width="28"
            />
            <span className="max-w-28 truncate">
              @{post.author.name.split(' ')[0].toLocaleLowerCase('pt-BR')}
            </span>
          </div>
        </div>
        {actionMessage && (
          <p aria-live="polite" className="text-xs text-accent">
            {actionMessage}
          </p>
        )}
      </div>
    </article>
  )
}

export default PostCard
