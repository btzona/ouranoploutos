import { useEffect } from 'react'
import type { Dispatch } from '../data/types'
import { formatDate, isSafeHttpUrl } from '../lib/format'
import { imageForStory } from '../data'
import { LicensedImage } from './LicensedImage'

interface Props {
  story: Dispatch
  onClose: () => void
}

export function StoryModal({ story, onClose }: Props) {
  const image = imageForStory(story.id)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <article
        className="modal hud-frame"
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="meta-line">
          <span>{formatDate(story.date)}</span>
          <span>{story.sectionLabel}</span>
          {story.status ? <span className="badge">{story.status}</span> : null}
          {story.roboticsBeat ? <span className="badge">{story.roboticsBeat.replaceAll('_', ' ')}</span> : null}
        </div>
        <h2 id="story-title">{story.title}</h2>
        {image ? <LicensedImage image={image} /> : null}
        <p>{story.summary_original}</p>
        <div className="why">
          <div className="meta-line">Why it matters</div>
          <p style={{ margin: '0.35rem 0 0' }}>{story.why_it_matters}</p>
        </div>
        <div className="tag-row">
          {story.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <p className="note">
          Source: {story.source_name}
          {story.url_note ? ` — ${story.url_note}` : ''}
        </p>
        {story.supporting_sources && story.supporting_sources.length > 0 ? (
          <ul className="note">
            {story.supporting_sources.filter(isSafeHttpUrl).map((url) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {url}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="modal-actions">
          {isSafeHttpUrl(story.source_url) ? (
            <a
              className="btn solid"
              href={story.source_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open original source
            </a>
          ) : null}
          <button className="btn" type="button" onClick={onClose}>
            Close brief
          </button>
        </div>
      </article>
    </div>
  )
}
