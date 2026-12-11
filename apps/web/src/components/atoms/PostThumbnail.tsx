import { useState } from 'react'

type PostThumbnailProps = {
  src: string | null
  title: string
}

function PostThumbnail({ src, title }: PostThumbnailProps) {
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <div
        aria-label={`Imagem de capa indisponível: ${title}`}
        className="flex h-full min-h-48 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-panel via-watermark to-panel"
        role="img"
      >
        <span
          aria-hidden="true"
          className="select-none text-5xl font-semibold tracking-widest text-accent/70"
        >
          CC
        </span>
      </div>
    )
  }

  return (
    <img
      alt={`Imagem de capa: ${title}`}
      className="h-full min-h-48 w-full rounded-lg object-cover shadow-xl"
      decoding="async"
      loading="lazy"
      onError={() => setHasError(true)}
      src={src}
    />
  )
}

export default PostThumbnail
