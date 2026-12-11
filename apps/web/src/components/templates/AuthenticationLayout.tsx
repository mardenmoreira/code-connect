import type { ReactNode } from 'react'

type AuthenticationLayoutProps = {
  bannerAlt: string
  bannerSrc: string
  children: ReactNode
}

function BrandWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 320 300"
    >
      <path
        d="M95 250V102a55 55 0 0 1 110 0v88a55 55 0 0 0 110 0V74"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="24"
      />
      <path
        d="M5 222V74a55 55 0 0 1 110 0v88a55 55 0 0 0 110 0V46"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="24"
      />
    </svg>
  )
}

function AuthenticationLayout({
  bannerAlt,
  bannerSrc,
  children,
}: AuthenticationLayoutProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020d11] px-4 py-8 text-[#e4e6e7]">
      <BrandWatermark className="pointer-events-none absolute -left-[82px] -top-[76px] h-[340px] w-[340px] text-[#07191f] opacity-70" />
      <BrandWatermark className="pointer-events-none absolute -bottom-[96px] -right-[60px] h-[340px] w-[340px] rotate-180 text-[#07191f] opacity-70" />

      <section className="relative z-10 grid w-full max-w-[588px] grid-cols-[240px_minmax(0,1fr)] items-center gap-8 rounded-[22px] bg-[#171c1e] px-[46px] py-8 shadow-[0_24px_70px_rgba(0,0,0,0.28)] max-[700px]:max-w-[440px] max-[700px]:grid-cols-1 max-[700px]:gap-6 max-[700px]:px-6 max-[700px]:py-6">
        <div
          aria-label={bannerAlt}
          className="auth-artwork h-[372px] w-[240px] rounded-[2px] max-[700px]:h-[216px] max-[700px]:w-full"
          role="img"
          style={{
            backgroundImage: `url("${bannerSrc}")`,
          }}
        />
        <div className="min-w-0">{children}</div>
      </section>
    </main>
  )
}

export default AuthenticationLayout
