import type { Dispatch } from '../data/types'
import { formatDate } from '../lib/format'

interface Props {
  story: Dispatch
  onOpen: (id: string) => void
}

export function StoryRow({ story, onOpen }: Props) {
  return (
    <button className="story-row" type="button" onClick={() => onOpen(story.id)}>
      <div className="story-date">{formatDate(story.date)}</div>
      <div>
        <div className="meta-line">
          <span>{story.sectionLabel}</span>
          {story.status ? <span className="badge">{story.status}</span> : null}
        </div>
        <h3>{story.title}</h3>
        <p>{story.summary_original}</p>
      </div>
      <div className="meta-line">{story.source_name}</div>
    </button>
  )
}
