import { useState, type FormEvent } from 'react'
import { getApiErrorMessage, registerUser } from '../../lib/api'
import { navigate } from '../../lib/navigation'
import ActionButton from '../atoms/ActionButton'
import InlineLink from '../atoms/InlineLink'
import LabeledField from '../molecules/LabeledField'
import SocialLoginOptions from '../molecules/SocialLoginOptions'

function RegisterForm() {
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    try {
      await registerUser({
        name: String(formData.get('name')),
        email: String(formData.get('email')),
        password: String(formData.get('password')),
      })
      navigate('/login?registered=1')
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'Não foi possível criar sua conta. Tente novamente.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      <h1 className="mb-[13px] text-base font-semibold leading-6 text-foreground">
        Cadastro
      </h1>
      <p className="mb-4 text-xs leading-5 text-foreground">
        Olá! Preencha seus dados.
      </p>

      <form
        aria-label="Criar cadastro"
        className="flex flex-col gap-[9px]"
        onSubmit={handleSubmit}
      >
        <LabeledField
          autoComplete="name"
          className="gap-1"
          id="register-name"
          label="Nome"
          labelClassName="text-xs leading-[14px]"
          inputClassName="!h-5 !px-2 !text-xs"
          name="name"
          placeholder="Nome completo"
        />
        <LabeledField
          autoComplete="email"
          className="gap-1"
          id="register-email"
          label="Email"
          labelClassName="text-xs leading-[14px]"
          inputClassName="!h-5 !px-2 !text-xs"
          name="email"
          placeholder="Digite seu email"
          type="email"
        />
        <LabeledField
          autoComplete="new-password"
          className="gap-1"
          id="register-password"
          label="Senha"
          labelClassName="text-xs leading-[14px]"
          inputClassName="!h-5 !px-2 !text-xs"
          minLength={8}
          name="password"
          placeholder="******"
          type="password"
        />

        <label className="-mt-[7px] flex cursor-pointer items-center gap-[5px] text-xs leading-[14px] text-muted">
          <input
            className="h-6 w-6 accent-accent-login focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-login"
            defaultChecked
            name="remember"
            type="checkbox"
          />
          Lembrar-me
        </label>

        {errorMessage && (
          <p className="text-xs text-red-400" role="alert">
            {errorMessage}
          </p>
        )}

        <ActionButton
          className="mt-[5px] h-7 w-full bg-accent text-xs text-accent-foreground hover:bg-accent-hover"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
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

      <div className="mt-[18px]">
        <SocialLoginOptions compact />
      </div>

      <div className="mt-[15px] flex items-center justify-center gap-[5px] text-center">
        <p className="text-xs leading-[14px] text-foreground">Já tem conta?</p>
        <InlineLink
          className="inline-flex items-center gap-[5px] text-xs font-medium leading-[14px] text-accent-login no-underline hover:text-accent-link-hover"
          href="/login"
        >
          Faça seu login!
          <svg
            aria-hidden="true"
            className="h-[13px] w-[13px]"
            fill="none"
            viewBox="0 0 16 16"
          >
            <path
              d="M6 3H3v10h3m2-2 3-3-3-3m3 3H6m7-5v10"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
            />
          </svg>
        </InlineLink>
      </div>
    </div>
  )
}

export default RegisterForm
