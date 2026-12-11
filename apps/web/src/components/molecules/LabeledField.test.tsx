import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LabeledField from './LabeledField'

describe('LabeledField', () => {
  it('connects the visible label to a required input', () => {
    render(
      <LabeledField
        autoComplete="username"
        id="username"
        label="Email ou usuário"
        name="username"
      />,
    )

    expect(
      screen.getByRole('textbox', { name: 'Email ou usuário' }),
    ).toBeRequired()
  })
})
