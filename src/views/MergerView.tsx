import { StoryRow } from '../components/StoryRow'
import { archive, dispatches } from '../data'
import { formatPct, formatUsd } from '../lib/format'

interface Props {
  onOpen: (id: string) => void
}

export function MergerView({ onOpen }: Props) {
  const mergerStories = dispatches
    .filter((story) => story.section === 'merger')
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
  const muskStories = dispatches.filter((story) => story.section === 'musk')
  const tsla = archive.spcx_stock.tsla_context
  const ended = mergerStories.find((story) => story.id === 'mrg-06')

  return (
    <section>
      <div className="section-head">
        <div>
          <h2>Merger Watch</h2>
          <p>TSLA–SpaceX talks and the Musk corporate tape.</p>
        </div>
      </div>

      <div className="status-strip">
        <div className="panel hud-frame">
          <div className="meta-line">Status</div>
          <h3>Talks ended Dec 7, 2026</h3>
          <p className="note">
            Confirmed by Tesla 8-K and SpaceX filing. Valuation and other terms were unresolved.
          </p>
        </div>
        <div className="panel">
          <div className="meta-line">TSLA Dec 7</div>
          <h3>{formatUsd(tsla.dec7_close)}</h3>
          <p className="down">{formatPct(tsla.dec7_change_pct)}</p>
        </div>
        <div className="panel">
          <div className="meta-line">TSLA Dec 18</div>
          <h3>{formatUsd(tsla.dec18_close)}</h3>
          <p className={tsla.dec18_change_pct >= 0 ? 'up' : 'down'}>
            {formatPct(tsla.dec18_change_pct)}
          </p>
          <p className="note">Oct 30 close {formatUsd(tsla.oct30_close)}</p>
        </div>
      </div>

      {ended ? (
        <div className="panel">
          <h3>Confirmed close of talks</h3>
          <p>{ended.summary_original}</p>
          <button className="btn" type="button" onClick={() => onOpen(ended.id)}>
            Read the Dec 7 brief
          </button>
        </div>
      ) : null}

      <div className="panel">
        <h3>Merger timeline</h3>
        <div className="timeline">
          {mergerStories.map((story) => (
            <button key={story.id} type="button" onClick={() => onOpen(story.id)}>
              <div className="when">
                {story.date}
                {story.status ? ` · ${story.status}` : ''}
              </div>
              <strong>{story.title}</strong>
              <p className="note">{story.why_it_matters}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>SpaceX and Musk corporate moves · {muskStories.length}</h3>
        <div className="story-list">
          {muskStories.map((story) => (
            <StoryRow key={story.id} story={story} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  )
}
