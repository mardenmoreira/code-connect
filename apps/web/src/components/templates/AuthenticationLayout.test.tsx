import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AuthenticationLayout from './AuthenticationLayout'

describe('AuthenticationLayout', () => {
  it('accepts a banner and content so other auth pages can reuse the layout', () => {
    render(
      <AuthenticationLayout
        bannerAlt="Banner de cadastro"
        bannerSrc="/banner-register.png"
      >
        <h1>Cadastro</h1>
      </AuthenticationLayout>,
    )

    expect(
      screen.getByRole('img', { name: 'Banner de cadastro' }).getAttribute('style'),
    ).toContain('/banner-register.png')
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeVisible()
  })
})
