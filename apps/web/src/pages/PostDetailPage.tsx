import { useEffect, useState, type FormEvent } from 'react'
import PostCard from '../components/organisms/PostCard'
import FeedLayout from '../components/templates/FeedLayout'
import {
  addPostComment,
  getApiErrorMessage,
  getPost,
  isUnauthorizedApiError,
  type Post,
} from '../lib/api'
import { navigate } from '../lib/navigation'
import { clearAccessToken, getAccessToken } from '../lib/session'

type PostDetailPageProps = {
  postId: string
}

function PostDetailPage({ postId }: PostDetailPageProps) {
  const [loadState, setLoadState] = useState<{
    postId: string
    post: Post | null
    errorMessage: string
  }>({ postId: '', post: null, errorMessage: '' })
  const [commentErrorMessage, setCommentErrorMessage] = useState('')
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isCurrentPost = loadState.postId === postId
  const post = isCurrentPost ? loadState.post : null
  const isLoading = !isCurrentPost
  const errorMessage = isCurrentPost ? loadState.errorMessage : ''

  useEffect(() => {
    let isCurrent = true
    getPost(postId, getAccessToken())
      .then((result) => {
        if (isCurrent) {
          setLoadState({ postId, post: result, errorMessage: '' })
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setLoadState({
            postId,
            post: null,
            errorMessage: getApiErrorMessage(
              error,
              'Não foi possível carregar esta publicação.',
            ),
          })
        }
      })
    return () => {
      isCurrent = false
    }
  }, [postId])

  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const accessToken = getAccessToken()
    if (!accessToken) {
      navigate('/login')
      return
    }

    setIsSubmitting(true)
    setCommentErrorMessage('')
    try {
      const updatedPost = await addPostComment(postId, comment, accessToken)
      setLoadState({ postId, post: updatedPost, errorMessage: '' })
      setComment('')
    } catch (error: unknown) {
      if (isUnauthorizedApiError(error)) {
        clearAccessToken()
        navigate('/login')
      }
      setCommentErrorMessage(
        getApiErrorMessage(error, 'Não foi possível enviar o comentário.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <FeedLayout
      activePage="detail"
      onPostCreated={(createdPost) => navigate(`/posts/${createdPost.id}`)}
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <button
          className="w-fit text-sm text-muted hover:text-accent"
          onClick={() => navigate('/feed')}
          type="button"
        >
          ← Voltar ao feed
        </button>
        {isLoading && (
          <p className="py-8 text-center text-sm text-muted" role="status">
            Carregando publicação...
          </p>
        )}
        {errorMessage && (
          <p className="rounded-md border border-red-500/50 px-4 py-3 text-sm text-red-300" role="alert">
            {errorMessage}
          </p>
        )}
        {commentErrorMessage && (
          <p className="rounded-md border border-red-500/50 px-4 py-3 text-sm text-red-300" role="alert">
            {commentErrorMessage}
          </p>
        )}
        {post && (
          <>
            <PostCard
              authenticated={Boolean(getAccessToken())}
              detail
              post={post}
            />
            <section
              aria-labelledby="comments-title"
              className="rounded-lg bg-panel p-5 sm:p-6"
              id="comments"
            >
              <h2 className="mb-5 text-lg font-semibold text-foreground-strong" id="comments-title">
                Comentários ({post.commentCount})
              </h2>
              {getAccessToken() ? (
                <form className="mb-6 flex flex-col gap-3" onSubmit={handleCommentSubmit}>
                  <label className="flex flex-col gap-2 text-sm">
                    Escreva um comentário
                    <textarea
                      className="min-h-24 resize-y rounded-md bg-page px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      maxLength={2000}
                      onChange={(event) => setComment(event.target.value)}
                      required
                      value={comment}
                    />
                  </label>
                  <button
                    className="self-end rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60"
                    disabled={isSubmitting || !comment.trim()}
                    type="submit"
                  >
                    {isSubmitting ? 'Enviando...' : 'Comentar'}
                  </button>
                </form>
              ) : (
                <p className="mb-6 text-sm text-muted">
                  <a
                    className="text-accent underline underline-offset-2"
                    href="/login"
                    onClick={(event) => {
                      event.preventDefault()
                      navigate('/login')
                    }}
                  >
                    Entre na sua conta
                  </a>{' '}
                  para comentar nesta publicação.
                </p>
              )}

              {post.comments.length > 0 ? (
                <ul className="flex flex-col divide-y divide-divider/30">
                  {post.comments.map((item) => (
                    <li className="py-4 first:pt-0 last:pb-0" key={item.id}>
                      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {item.author.name}
                        </span>
                        <time className="text-xs text-muted" dateTime={item.createdAt}>
                          {new Intl.DateTimeFormat('pt-BR', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(item.createdAt))}
                        </time>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-foreground-muted">
                        {item.content}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Ainda não há comentários.</p>
              )}
            </section>
          </>
        )}
      </div>
    </FeedLayout>
  )
}

export default PostDetailPage
