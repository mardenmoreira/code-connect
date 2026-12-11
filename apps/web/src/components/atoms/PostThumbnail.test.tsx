import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PostThumbnail from './PostThumbnail'

describe('PostThumbnail', () => {
  it('shows a branded placeholder when a post has no thumbnail', () => {
    render(<PostThumbnail src={null} title="Post sem imagem" />)

    expect(
      screen.getByRole('img', {
        name: 'Imagem de capa indisponível: Post sem imagem',
      }),
    ).toBeVisible()
  })

  it('falls back to the placeholder when the image cannot be loaded', () => {
    render(<PostThumbnail src="/missing.png" title="Post com imagem quebrada" />)
    fireEvent.error(screen.getByRole('img', { name: 'Imagem de capa: Post com imagem quebrada' }))

    expect(
      screen.getByRole('img', {
        name: 'Imagem de capa indisponível: Post com imagem quebrada',
      }),
    ).toBeVisible()
  })
})
