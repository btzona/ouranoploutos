import { useState } from 'react'
import type { LicensedImage as LicensedImageRecord } from '../data/types'
import { isSafeHttpUrl } from '../lib/format'

interface Props {
  image: LicensedImageRecord
  variant?: 'hero' | 'feature'
}

export function LicensedImage({ image, variant = 'feature' }: Props) {
  const [failed, setFailed] = useState(false)
  const mediaClass = variant === 'hero' ? 'hero-media' : 'feature-media'

  return (
    <figure className="licensed-figure" style={{ margin: 0 }}>
      {failed ? (
        <div className={`licensed fallback ${mediaClass}`} role="img" aria-label={image.subject}>
          Image unavailable. {image.subject}
        </div>
      ) : (
        <div className={`licensed ${mediaClass}`}>
          <img
            src={image.direct_url}
            alt={image.subject}
            loading={variant === 'hero' ? 'eager' : 'lazy'}
            onError={() => setFailed(true)}
          />
        </div>
      )}
      <figcaption className="photo-credit">
        {image.attribution}. {image.license}.{' '}
        {isSafeHttpUrl(image.source_page) ? (
          <a
            href={image.source_page}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            Source
          </a>
        ) : null}
      </figcaption>
    </figure>
  )
}
