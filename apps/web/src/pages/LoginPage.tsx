import AuthenticationLayout from '../components/templates/AuthenticationLayout'
import LoginForm from '../components/organisms/LoginForm'

type LoginPageProps = {
  registrationSucceeded?: boolean
}

function LoginPage({ registrationSucceeded = false }: LoginPageProps) {
  return (
    <AuthenticationLayout
      bannerAlt="Profissional em um ambiente de conexão e colaboração digital"
      bannerSrc="/banner-login.webp"
    >
      <LoginForm registrationSucceeded={registrationSucceeded} />
    </AuthenticationLayout>
  )
}

export default LoginPage
