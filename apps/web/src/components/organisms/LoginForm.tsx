import ActionButton from '../atoms/ActionButton'
import InlineLink from '../atoms/InlineLink'
import LabeledField from '../molecules/LabeledField'
import SocialLoginOptions from '../molecules/SocialLoginOptions'

function LoginForm() {
  return (
    <div className="w-full">
      <h1 className="mb-[3px] text-[19px] font-semibold leading-6 tracking-[-0.3px] text-[#e1e3e4]">
        Login
      </h1>
      <p className="mb-5 text-[12px] leading-5 text-[#e0e2e3]">
        Boas-vindas! Faça seu login.
      </p>

      <form
        aria-label="Entrar"
        className="flex flex-col gap-[10px]"
        onSubmit={(event) => event.preventDefault()}
      >
        <LabeledField
          autoComplete="username"
          id="login-username"
          label="Email ou usuário"
          name="username"
        />
        <LabeledField
          autoComplete="current-password"
          id="login-password"
          label="Senha"
          name="password"
          type="password"
        />

        <div className="-mt-[7px] flex items-center justify-between gap-2 text-[9px] leading-4">
          <label className="flex cursor-pointer items-center gap-[5px] text-[#969a9b]">
            <input
              className="h-[14px] w-[14px] accent-[#7bff89] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7bff89]"
              defaultChecked
              name="remember"
              type="checkbox"
            />
            Lembrar-me
          </label>
          <InlineLink
            className="text-[#dfe2e3]"
            href="/forgot-password"
          >
            Esqueci a senha
          </InlineLink>
        </div>

        <ActionButton
          className="mt-[7px] h-[30px] w-full bg-[#7bff89] text-[11px] text-[#07160b] hover:bg-[#93ff9e]"
          type="submit"
        >
          Login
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
        <p className="text-[9px] leading-4 text-[#dfe2e3]">
          Ainda não tem conta?
        </p>
        <InlineLink
          className="inline-flex items-center gap-[8px] text-[12px] font-medium leading-5 text-[#7bff89] no-underline hover:text-[#a0ffaa]"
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
