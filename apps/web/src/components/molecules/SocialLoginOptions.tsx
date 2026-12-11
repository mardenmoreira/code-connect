const providers = [
  { label: 'GitHub', src: '/github.png' },
  { label: 'Gmail', src: '/gmail.png' },
]

function SocialLoginOptions({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-label="Outras contas"
      className={`flex flex-col ${compact ? 'gap-1' : 'gap-[7px]'}`}
    >
      <div
        className={`flex items-center gap-[10px] text-xs text-foreground-muted ${
          compact ? 'leading-3' : ''
        }`}
      >
        <span className="h-px flex-1 bg-divider" />
        <span>ou entre com outras contas</span>
        <span className="h-px flex-1 bg-divider" />
      </div>
      <ul className="flex justify-center gap-4">
        {providers.map((provider) => (
          <li
            className="flex min-w-[22px] flex-col items-center gap-[2px] text-xs leading-3 text-social-label"
            key={provider.label}
          >
            <img
              alt=""
              className={`object-contain ${compact ? 'h-4 w-4' : 'h-5 w-5'}`}
              src={provider.src}
            />
            <span>{provider.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SocialLoginOptions
