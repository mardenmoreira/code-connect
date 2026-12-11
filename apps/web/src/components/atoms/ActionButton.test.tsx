import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ActionButton from './ActionButton'

describe('ActionButton', () => {
  it('uses the requested button type and renders its label', () => {
    render(
      <ActionButton type="submit">
        Entrar
      </ActionButton>,
    )

    expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute(
      'type',
      'submit',
    )
  })
})
