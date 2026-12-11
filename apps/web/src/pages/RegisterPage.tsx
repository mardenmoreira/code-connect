import AuthenticationLayout from '../components/templates/AuthenticationLayout'
import RegisterForm from '../components/organisms/RegisterForm'

function RegisterPage() {
  return (
    <AuthenticationLayout
      bannerAlt="Profissional em um ambiente de conexão e colaboração digital"
      bannerLogo
      bannerSrc="/banner-register-image.webp"
    >
      <RegisterForm />
    </AuthenticationLayout>
  )
}

export default RegisterPage
