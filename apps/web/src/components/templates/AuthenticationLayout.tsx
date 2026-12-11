import type { ReactNode } from 'react'

type AuthenticationLayoutProps = {
  bannerAlt: string
  bannerLogo?: boolean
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
  bannerLogo = false,
  bannerSrc,
  children,
}: AuthenticationLayoutProps) {
  const fallbackSrc = bannerSrc.replace(/\.webp$/, '.png')
  const highResolutionSrc = bannerSrc.replace(/\.webp$/, '@2x.webp')

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-page px-4 py-8 text-foreground">
      <BrandWatermark className="pointer-events-none absolute -left-[82px] -top-[76px] h-[340px] w-[340px] text-watermark opacity-70" />
      <BrandWatermark className="pointer-events-none absolute -bottom-[96px] -right-[60px] h-[340px] w-[340px] rotate-180 text-watermark opacity-70" />

      <section className="relative z-10 grid w-full max-w-[530px] -translate-y-8 grid-cols-[217px_minmax(0,1fr)] items-center gap-[29px] rounded-[17px] bg-panel px-10 py-[31.5px] shadow-[0_24px_70px_rgba(0,0,0,0.28)] max-[700px]:max-w-[440px] max-[700px]:translate-y-0 max-[700px]:grid-cols-1 max-[700px]:gap-6 max-[700px]:px-6 max-[700px]:py-6">
        <div
          aria-label={bannerAlt}
          className="relative h-[360px] w-[217px] overflow-hidden rounded-[2px] max-[700px]:h-[216px] max-[700px]:w-full"
          role="img"
        >
          <picture>
            <source
              srcSet={`${bannerSrc} 1x, ${highResolutionSrc} 2x`}
              type="image/webp"
            />
            <img
              alt=""
              className="h-full w-full object-cover"
              decoding="async"
              fetchPriority="high"
              height={360}
              src={fallbackSrc}
              width={217}
            />
          </picture>
          {bannerLogo && (
            <div
              aria-hidden="true"
              className="absolute bottom-[18px] left-1/2 h-[40px] w-[127px] -translate-x-1/2 scale-[0.53] origin-bottom"
            >
              <img
                alt=""
                className="absolute left-0 top-[14px]"
                src="/register-logo-mark-left.svg"
              />
              <img
                alt=""
                className="absolute left-[12px] top-[6px]"
                src="/register-logo-mark-top.svg"
              />
              <img
                alt=""
                className="absolute left-[34px] top-0"
                src="/register-logo-type.svg"
              />
            </div>
          )}
        </div>
        <div className="min-w-0 translate-y-[3px] max-[700px]:translate-y-0">
          {children}
        </div>
      </section>
    </main>
  )
}

export default AuthenticationLayout
