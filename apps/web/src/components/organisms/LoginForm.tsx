import { useState, type FormEvent } from 'react'
import { getApiErrorMessage, loginUser } from '../../lib/api'
import { navigate } from '../../lib/navigation'
import { storeAccessToken } from '../../lib/session'
import ActionButton from '../atoms/ActionButton'
import InlineLink from '../atoms/InlineLink'
import LabeledField from '../molecules/LabeledField'
import SocialLoginOptions from '../molecules/SocialLoginOptions'

type LoginFormProps = {
  registrationSucceeded?: boolean
}

function LoginForm({ registrationSucceeded = false }: LoginFormProps) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email'))
    const password = String(formData.get('password'))
    const remember = formData.get('remember') === 'on'

    try {
      const { accessToken } = await loginUser({ email, password })
      storeAccessToken(accessToken, remember)
      navigate('/dashboard')
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'Email ou senha inválidos.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      <h1 className="mb-[3px] text-xl font-semibold leading-6 tracking-[-0.3px] text-foreground-strong">
        Login
      </h1>
      <p className="mb-5 text-xs leading-5 text-foreground-muted">
        Boas-vindas! Faça seu login.
      </p>

      {registrationSucceeded && (
        <p className="mb-3 text-xs text-accent" role="status">
          Cadastro realizado com sucesso. Faça login para continuar.
        </p>
      )}

      <form
        aria-label="Entrar"
        className="flex flex-col gap-[10px]"
        onSubmit={handleSubmit}
      >
        <LabeledField
          autoComplete="email"
          id="login-email"
          label="Email"
          name="email"
          type="email"
        />
        <LabeledField
          autoComplete="current-password"
          id="login-password"
          label="Senha"
          name="password"
          type="password"
        />

        <div className="-mt-[7px] flex items-center justify-between gap-2 text-xs leading-4">
          <label className="flex cursor-pointer items-center gap-[5px] text-muted">
            <input
              className="h-6 w-6 accent-accent-login focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-login"
              defaultChecked
              name="remember"
              type="checkbox"
            />
            Lembrar-me
          </label>
          <InlineLink
            className="text-foreground-soft"
            href="/forgot-password"
          >
            Esqueci a senha
          </InlineLink>
        </div>

        {errorMessage && (
          <p className="text-xs text-red-400" role="alert">
            {errorMessage}
          </p>
        )}

        <ActionButton
          className="mt-[7px] h-[30px] w-full bg-accent-login text-xs text-accent-login-foreground hover:bg-accent-hover"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Entrando...' : 'Login'}
          <svg
            aria-hidden="true"
            className="h-[13px] w-[13px]"
            fill="none"
            viewBox="0 0 16 16"
          >
            <path
              d="M3 8h9m-4-4 4 4-4 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            />
          </svg>
        </ActionButton>
      </form>

      <div className="mt-[19px]">
        <SocialLoginOptions />
      </div>

      <div className="mt-[17px] flex flex-col items-center gap-[5px] text-center">
        <p className="text-xs leading-4 text-foreground-soft">
          Ainda não tem conta?
        </p>
        <InlineLink
          className="inline-flex items-center gap-[8px] text-xs font-medium leading-5 text-accent-login no-underline hover:text-accent-link-hover"
          href="/register"
        >
          Crie seu cadastro!
          <svg
            aria-hidden="true"
            className="h-[16px] w-[16px]"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M6 2h2v2h4V2h2v2h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h2V2Zm-1 6v8h10V8H5Zm2 2h2v2H7v-2Zm4 0h2v2h-2v-2Z" />
          </svg>
        </InlineLink>
      </div>
    </div>
  )
}

export default LoginForm
