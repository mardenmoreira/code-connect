import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import InlineLink from './InlineLink'

describe('InlineLink', () => {
  it('renders a link to the provided destination', () => {
    render(<InlineLink href="/register">Criar cadastro</InlineLink>)

    expect(screen.getByRole('link', { name: 'Criar cadastro' })).toHaveAttribute(
      'href',
      '/register',
    )
  })
})
