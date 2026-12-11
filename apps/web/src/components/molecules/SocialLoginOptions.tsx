const providers = [
  { label: 'GitHub', src: '/github.png' },
  { label: 'Gmail', src: '/gmail.png' },
]

function SocialLoginOptions() {
  return (
    <section aria-label="Outras contas" className="flex flex-col gap-[7px]">
      <div className="flex items-center gap-[10px] text-[10px] text-[#e0e2e3]">
        <span className="h-px flex-1 bg-[#777c7d]" />
        <span>ou entre com outras contas</span>
        <span className="h-px flex-1 bg-[#777c7d]" />
      </div>
      <ul className="flex justify-center gap-4">
        {providers.map((provider) => (
          <li
            className="flex min-w-[22px] flex-col items-center gap-[2px] text-[8px] leading-3 text-[#d5d8d9]"
            key={provider.label}
          >
            <img
              alt=""
              className="h-5 w-5 object-contain"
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
