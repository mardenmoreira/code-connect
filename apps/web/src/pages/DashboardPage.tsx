import { useEffect, useState } from 'react'
import {
  getApiErrorMessage,
  getCurrentUser,
  isUnauthorizedApiError,
  type PublicUser,
} from '../lib/api'
import { navigate } from '../lib/navigation'
import { clearAccessToken, getAccessToken } from '../lib/session'

function DashboardPage() {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const accessToken = getAccessToken()
    if (!accessToken) {
      navigate('/login')
      return
    }

    let isCurrent = true
    getCurrentUser(accessToken)
      .then((currentUser) => {
        if (isCurrent) {
          setUser(currentUser)
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          const isUnauthorized = isUnauthorizedApiError(error)
          if (isUnauthorized) {
            clearAccessToken()
          }
          setErrorMessage(
            getApiErrorMessage(
              error,
              isUnauthorized
                ? 'Sua sessão expirou. Faça login novamente.'
                : 'Não foi possível carregar seus dados. Tente novamente.',
            ),
          )
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [])

  function handleLogout() {
    clearAccessToken()
    navigate('/')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-4 py-8 text-foreground">
      <section
        aria-labelledby="dashboard-title"
        className="w-full max-w-md rounded-2xl bg-panel p-8 shadow-2xl"
      >
        <h1
          className="mb-6 text-xl font-semibold text-foreground-strong"
          id="dashboard-title"
        >
          Minha conta
        </h1>

        {isLoading ? (
          <p role="status">Carregando seus dados...</p>
        ) : errorMessage ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-red-400" role="alert">
              {errorMessage}
            </p>
            <button
              className="w-fit text-sm text-accent underline underline-offset-2"
              onClick={handleLogout}
              type="button"
            >
              Voltar para o login
            </button>
          </div>
        ) : user ? (
          <div className="flex flex-col gap-2 text-sm">
            <p>
              <span className="font-semibold">Nome:</span> {user.name}
            </p>
            <p>
              <span className="font-semibold">Email:</span> {user.email}
            </p>
            <button
              className="mt-4 w-fit rounded bg-accent px-4 py-2 font-semibold text-accent-foreground"
              onClick={handleLogout}
              type="button"
            >
              Sair
            </button>
          </div>
        ) : null}
      </section>
    </main>
  )
}

export default DashboardPage
