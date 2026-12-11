import type { ButtonHTMLAttributes } from 'react'

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

function ActionButton({
  children,
  className = '',
  type = 'button',
  ...props
}: ActionButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-login ${className}`}
      type={type}
      {...props}
    >
      {children}
    </button>
  )
}

export default ActionButton
