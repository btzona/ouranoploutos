import { archive, dispatches } from '../data'
import { formatPct, formatUsd } from '../lib/format'
import { StoryRow } from './StoryRow'

interface Props {
  onOpen: (id: string) => void
}

export function MergerWatch({ onOpen }: Props) {
  const mergerStories = dispatches
    .filter((story) => story.section === 'merger')
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
  const muskStories = dispatches.filter((story) => story.section === 'musk')
  const tsla = archive.spcx_stock.tsla_context
  const ended = mergerStories.find((story) => story.id === 'mrg-06')

  return (
    <section className="panel hud-frame merger-watch" aria-labelledby="merger-watch-title">
      <div className="merger-watch-head">
        <div>
          <div className="meta-line">SPCX module</div>
          <h3 id="merger-watch-title">TSLA MERGER WATCH</h3>
        </div>
        <strong className="merger-status">TALKS ENDED DEC 7, 2026</strong>
      </div>
      <p className="note">
        Confirmed by Tesla 8-K and SpaceX filing. Valuation and other terms were unresolved.
      </p>
      <div className="merger-tape">
        <span>
          TSLA Dec 7 {formatUsd(tsla.dec7_close)}{' '}
          <b className="down">{formatPct(tsla.dec7_change_pct)}</b>
        </span>
        <span>
          TSLA Dec 18 {formatUsd(tsla.dec18_close)}{' '}
          <b className={tsla.dec18_change_pct >= 0 ? 'up' : 'down'}>
            {formatPct(tsla.dec18_change_pct)}
          </b>
        </span>
        {tsla.dec21_close !== undefined && tsla.dec21_change_pct !== undefined ? (
          <span>
            TSLA Dec 21 {formatUsd(tsla.dec21_close)}{' '}
            <b className={tsla.dec21_change_pct >= 0 ? 'up' : 'down'}>
              {formatPct(tsla.dec21_change_pct)}
            </b>
          </span>
        ) : null}
        {tsla.dec22_close !== undefined && tsla.dec22_change_pct !== undefined ? (
          <span>
            TSLA Dec 22 {formatUsd(tsla.dec22_close)}{' '}
            <b className={tsla.dec22_change_pct >= 0 ? 'up' : 'down'}>
              {formatPct(tsla.dec22_change_pct)}
            </b>
          </span>
        ) : null}
        {tsla.dec24_close !== undefined && tsla.dec24_change_pct !== undefined ? (
          <span>
            TSLA Dec 24 {formatUsd(tsla.dec24_close)}{' '}
            <b className={tsla.dec24_change_pct >= 0 ? 'up' : 'down'}>
              {formatPct(tsla.dec24_change_pct)}
            </b>
          </span>
        ) : null}
        {tsla.dec28_close !== undefined && tsla.dec28_change_pct !== undefined ? (
          <span>
            TSLA Dec 28 {formatUsd(tsla.dec28_close)}{' '}
            <b className={tsla.dec28_change_pct >= 0 ? 'up' : 'down'}>
              {formatPct(tsla.dec28_change_pct)}
            </b>
          </span>
        ) : null}
        {tsla.dec29_close !== undefined && tsla.dec29_change_pct !== undefined ? (
          <span>
            TSLA Dec 29 {formatUsd(tsla.dec29_close)}{' '}
            <b className={tsla.dec29_change_pct >= 0 ? 'up' : 'down'}>
              {formatPct(tsla.dec29_change_pct)}
            </b>
          </span>
        ) : null}
        {tsla.dec31_close !== undefined && tsla.dec31_change_pct !== undefined ? (
          <span>
            TSLA Dec 31 {formatUsd(tsla.dec31_close)}{' '}
            <b className={tsla.dec31_change_pct >= 0 ? 'up' : 'down'}>
              {formatPct(tsla.dec31_change_pct)}
            </b>
          </span>
        ) : null}
        {tsla.dec31_ratio_to_spcx !== undefined ? (
          <span>TSLA/SPCX ~{tsla.dec31_ratio_to_spcx.toFixed(2)}x</span>
        ) : tsla.dec29_ratio_to_spcx !== undefined ? (
          <span>TSLA/SPCX ~{tsla.dec29_ratio_to_spcx.toFixed(2)}x</span>
        ) : null}
        <span>Oct 30 close {formatUsd(tsla.oct30_close)}</span>
      </div>
      <p className="note">
        ARK’s Brett Winton expects Tesla–SpaceX merger talks to restart within three to six months.
        Status remains terminated Dec 7.
      </p>
      {ended ? (
        <button className="btn" type="button" onClick={() => onOpen(ended.id)}>
          Read the Dec 7 brief
        </button>
      ) : null}

      <h4>Compact timeline</h4>
      <div className="timeline merger-timeline">
        {mergerStories.map((story) => (
          <button key={story.id} type="button" onClick={() => onOpen(story.id)}>
            <div className="when">
              {story.date}
              {story.status ? ` · ${story.status}` : ''}
            </div>
            <strong>{story.title}</strong>
          </button>
        ))}
      </div>

      <h4>Merger and corporate-move dispatches · {mergerStories.length + muskStories.length}</h4>
      <div className="story-list">
        {[...mergerStories, ...muskStories]
          .slice()
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((story) => (
            <StoryRow key={story.id} story={story} onOpen={onOpen} />
          ))}
      </div>
    </section>
  )
}
