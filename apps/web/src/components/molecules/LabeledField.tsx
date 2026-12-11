import TextInput from '../atoms/TextInput'

type LabeledFieldProps = {
  autoComplete: string
  className?: string
  id: string
  inputClassName?: string
  labelClassName?: string
  label: string
  minLength?: number
  name: string
  placeholder?: string
  type?: 'email' | 'text' | 'password'
}

function LabeledField({
  autoComplete,
  className = '',
  id,
  inputClassName = '',
  labelClassName = '',
  label,
  minLength,
  name,
  placeholder,
  type = 'text',
}: LabeledFieldProps) {
  return (
    <div className={`flex flex-col gap-[5px] ${className}`}>
      <label
        className={`text-xs leading-4 text-foreground-label ${labelClassName}`}
        htmlFor={id}
      >
        {label}
      </label>
      <TextInput
        autoComplete={autoComplete}
        id={id}
        minLength={minLength}
        name={name}
        placeholder={placeholder}
        required
        type={type}
        className={inputClassName}
      />
    </div>
  )
}

export default LabeledField
