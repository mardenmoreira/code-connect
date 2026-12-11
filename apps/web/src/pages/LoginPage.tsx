import AuthenticationLayout from '../components/templates/AuthenticationLayout'
import LoginForm from '../components/organisms/LoginForm'

function LoginPage() {
  return (
    <AuthenticationLayout
      bannerAlt="Profissional em um ambiente de conexão e colaboração digital"
      bannerSrc="/banner-login.png"
    >
      <LoginForm />
    </AuthenticationLayout>
  )
}

export default LoginPage
