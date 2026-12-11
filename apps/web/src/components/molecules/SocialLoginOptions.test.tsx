import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SocialLoginOptions from './SocialLoginOptions'

describe('SocialLoginOptions', () => {
  it('shows both available social providers without implying OAuth behavior', () => {
    render(<SocialLoginOptions />)

    expect(screen.getByRole('region', { name: 'Outras contas' })).toBeVisible()
    expect(screen.getByText('GitHub')).toBeVisible()
    expect(screen.getByText('Gmail')).toBeVisible()
  })
})
