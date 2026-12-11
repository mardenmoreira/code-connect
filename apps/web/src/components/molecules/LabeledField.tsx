import TextInput from '../atoms/TextInput'

type LabeledFieldProps = {
  autoComplete: string
  id: string
  label: string
  name: string
  type?: 'text' | 'password'
}

function LabeledField({
  autoComplete,
  id,
  label,
  name,
  type = 'text',
}: LabeledFieldProps) {
  return (
    <div className="flex flex-col gap-[5px]">
      <label className="text-[11px] leading-4 text-[#e2e4e5]" htmlFor={id}>
        {label}
      </label>
      <TextInput
        autoComplete={autoComplete}
        id={id}
        name={name}
        required
        type={type}
      />
    </div>
  )
}

export default LabeledField
