import type { AnchorHTMLAttributes } from 'react'

type InlineLinkProps = AnchorHTMLAttributes<HTMLAnchorElement>

function InlineLink({ children, className = '', ...props }: InlineLinkProps) {
  return (
    <a
      className={`underline underline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-login ${className}`}
      {...props}
    >
      {children}
    </a>
  )
}

export default InlineLink
