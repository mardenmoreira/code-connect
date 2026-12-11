import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TextInput from './TextInput'

describe('TextInput', () => {
  it('preserves native input attributes for accessible forms', () => {
    render(
      <label>
        Usuário
        <TextInput name="username" required />
      </label>,
    )

    expect(screen.getByRole('textbox', { name: 'Usuário' })).toBeRequired()
  })
})
