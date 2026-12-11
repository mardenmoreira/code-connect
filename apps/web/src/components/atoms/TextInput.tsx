import type { InputHTMLAttributes } from 'react'

type TextInputProps = InputHTMLAttributes<HTMLInputElement>

function TextInput({ className = '', ...props }: TextInputProps) {
  return (
    <input
      className={`h-6 w-full rounded-[4px] border border-transparent bg-field px-[9px] text-xs leading-none text-field-foreground placeholder:text-placeholder focus:border-accent-login focus:outline-none focus:ring-2 focus:ring-accent-login/30 ${className}`}
      {...props}
    />
  )
}

export default TextInput
