import type { InputHTMLAttributes } from 'react'

type TextInputProps = InputHTMLAttributes<HTMLInputElement>

function TextInput({ className = '', ...props }: TextInputProps) {
  return (
    <input
      className={`h-6 w-full rounded-[4px] border border-transparent bg-[#8b8b8b] px-[9px] text-[10px] leading-none text-[#111719] placeholder:text-[#383b3c] focus:border-[#7bff89] focus:outline-none focus:ring-2 focus:ring-[#7bff89]/30 ${className}`}
      {...props}
    />
  )
}

export default TextInput
