import { lazy, Suspense, useEffect, useState } from 'react'
import './App.css'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const FeedPage = lazy(() => import('./pages/FeedPage'))
const PostDetailPage = lazy(() => import('./pages/PostDetailPage'))

function App() {
  const [location, setLocation] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }))
  const isRegisterPage = location.pathname === '/register'
  const isDashboardPage = location.pathname === '/dashboard'
  const isFeedPage = location.pathname === '/' || location.pathname === '/feed'
  const postMatch = location.pathname.match(/^\/posts\/([^/]+)$/)
  const registrationSucceeded =
    location.pathname === '/login' &&
    new URLSearchParams(location.search).has('registered')
  const pageTitle = isFeedPage
    ? 'Feed'
    : postMatch
      ? 'Publicação'
      : isDashboardPage
        ? 'Minha conta'
        : isRegisterPage
          ? 'Cadastro'
          : 'Login'
  const pageDescription = isFeedPage || postMatch
    ? 'Publicações da comunidade Code Connect.'
    : isDashboardPage
      ? 'Sua conta Code Connect.'
      : isRegisterPage
        ? 'Crie sua conta no Code Connect.'
        : 'Acesse sua conta Code Connect.'

  useEffect(() => {
    document.title = `${pageTitle} | Code Connect`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', pageDescription)
  }, [pageDescription, pageTitle])

  useEffect(() => {
    const updateLocation = () => {
      setLocation({
        pathname: window.location.pathname,
        search: window.location.search,
      })
    }

    window.addEventListener('popstate', updateLocation)
    return () => window.removeEventListener('popstate', updateLocation)
  }, [])

  return (
    <Suspense fallback={null}>
      {isDashboardPage ? (
        <DashboardPage />
      ) : isFeedPage ? (
        <FeedPage />
      ) : postMatch ? (
        <PostDetailPage postId={decodeURIComponent(postMatch[1])} />
      ) : isRegisterPage ? (
        <RegisterPage />
      ) : (
        <LoginPage registrationSucceeded={registrationSucceeded} />
      )}
    </Suspense>
  )
}

export default App
