import { useMemo, useState } from 'react'
import { xFeed } from '../data'
import { isSafeHttpUrl } from '../lib/format'

type FeedFilter = 'all' | 'SpaceX' | 'elonmusk'

const FILTERS: Array<{ id: FeedFilter; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'SpaceX', label: '@SpaceX' },
  { id: 'elonmusk', label: '@elonmusk' },
]

function compactCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return value.toLocaleString('en-US')
}

function formatPostTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  })} UTC`
}

export function XComms() {
  const [filter, setFilter] = useState<FeedFilter>('all')
  const [open, setOpen] = useState(false)

  const posts = useMemo(() => {
    const rows = filter === 'all' ? xFeed.posts : xFeed.posts.filter((post) => post.handle === filter)
    return rows.slice().sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [filter])

  return (
    <aside className={`x-comms panel hud-frame${open ? ' open' : ''}`} aria-label="X COMMS feed">
      <button
        className="x-comms-toggle"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        X COMMS // {posts.length} POSTS
      </button>
      <div className="x-comms-body">
        <div className="x-comms-head">
          <div>
            <div className="meta-line">Native feed</div>
            <h3>X COMMS // @SpaceX & @elonmusk</h3>
          </div>
          <p className="note">Latest posts from @SpaceX and @elonmusk.</p>
        </div>
        <div className="x-comms-profiles">
          {xFeed.accounts.map((account) =>
            isSafeHttpUrl(account.url) ? (
              <a
                key={account.handle}
                className="chip"
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{account.handle}
              </a>
            ) : null,
          )}
        </div>
        <div className="cal-filters" role="group" aria-label="Filter X posts">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              className="chip"
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="x-comms-list">
          {posts.map((post) => (
            <article key={post.id} className="x-post">
              <div className="x-post-meta">
                <strong>@{post.handle}</strong>
                <time dateTime={post.created_at}>{formatPostTime(post.created_at)}</time>
              </div>
              <p>{post.text}</p>
              <div className="x-post-stats">
                <span>Replies {compactCount(post.metrics.reply_count)}</span>
                <span>Reposts {compactCount(post.metrics.retweet_count)}</span>
                <span>Likes {compactCount(post.metrics.like_count)}</span>
                <span>Views {compactCount(post.metrics.impression_count)}</span>
              </div>
              {isSafeHttpUrl(post.url) ? (
                <a href={post.url} target="_blank" rel="noopener noreferrer">
                  Open on x.com
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </aside>
  )
}
