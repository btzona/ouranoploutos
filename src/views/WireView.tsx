import { useMemo, useState } from 'react'
import { LicensedImage } from '../components/LicensedImage'
import { StoryRow } from '../components/StoryRow'
import { XComms } from '../components/XComms'
import {
  FEATURED_STORY_IDS,
  HERO_STORY_ID,
  SECTION_LABELS,
  allTags,
  archive,
  dispatchById,
  dispatches,
  imageForStory,
} from '../data'
import type { StorySection } from '../data/types'
import { matchesQuery } from '../lib/format'

interface Props {
  onOpen: (id: string) => void
}

const SECTIONS: Array<StorySection | 'all'> = [
  'all',
  'spcx',
  'musk',
  'merger',
  'orbit',
  'robotics',
  'systems',
]

export function WireView({ onOpen }: Props) {
  const hero = dispatchById.get(HERO_STORY_ID)
  const featured = FEATURED_STORY_IDS.map((id) => dispatchById.get(id)).filter(
    (story) => story !== undefined,
  )
  const [query, setQuery] = useState('')
  const [section, setSection] = useState<StorySection | 'all'>('all')
  const [tag, setTag] = useState('all')
  const [from, setFrom] = useState(archive.metadata.archive_start)
  const [to, setTo] = useState(archive.metadata.archive_end)

  const filtered = useMemo(() => {
    return dispatches.filter((story) => {
      if (section !== 'all' && story.section !== section) return false
      if (tag !== 'all' && !story.tags.includes(tag)) return false
      if (from && story.date < from) return false
      if (to && story.date > to) return false
      const blob = [
        story.title,
        story.summary_original,
        story.why_it_matters,
        story.source_name,
        story.category,
        story.tags.join(' '),
        story.status ?? '',
      ].join(' ')
      return matchesQuery(blob, query)
    })
  }, [from, query, section, tag, to])

  if (!hero) return null
  const heroImage = imageForStory(hero.id)

  return (
    <section className="wire-layout">
      <div className="wire-main">
      <div className="section-head">
        <div>
          <h2>Wire</h2>
          <p>Front-page dispatches.</p>
        </div>
      </div>

      <div className="hero-grid">
        <button className="hero-card hud-frame" type="button" onClick={() => onOpen(hero.id)}>
          <div className="hero-copy">
            <div className="meta-line">
              <span>Lead dispatch</span>
              <span>{hero.date}</span>
              <span>{hero.sectionLabel}</span>
            </div>
            <h3>{hero.title}</h3>
            <p className="note">{hero.summary_original}</p>
          </div>
          {heroImage ? <LicensedImage image={heroImage} variant="hero" /> : null}
        </button>
        <div className="feature-stack">
          {featured.map((story) => {
            const image = imageForStory(story.id)
            return (
              <button
                key={story.id}
                className="feature-card"
                type="button"
                onClick={() => onOpen(story.id)}
              >
                {image ? <LicensedImage image={image} /> : null}
                <div className="feature-copy">
                  <div className="meta-line">
                    <span>{story.date}</span>
                    <span>{story.sectionLabel}</span>
                  </div>
                  <h3>{story.title}</h3>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="filters">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search dispatches, tags, sources"
          aria-label="Search dispatches"
        />
        <select
          value={section}
          onChange={(event) => setSection(event.target.value as StorySection | 'all')}
          aria-label="Filter by section"
        >
          {SECTIONS.map((value) => (
            <option key={value} value={value}>
              {value === 'all' ? 'All beats' : SECTION_LABELS[value]}
            </option>
          ))}
        </select>
        <select value={tag} onChange={(event) => setTag(event.target.value)} aria-label="Filter by tag">
          <option value="all">All tags</option>
          {allTags.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={from}
          min={archive.metadata.archive_start}
          max={archive.metadata.archive_end}
          onChange={(event) => setFrom(event.target.value)}
          aria-label="From date"
        />
        <input
          type="date"
          value={to}
          min={archive.metadata.archive_start}
          max={archive.metadata.archive_end}
          onChange={(event) => setTo(event.target.value)}
          aria-label="To date"
        />
      </div>
      <div className="cal-filters">
        <button
          className="chip"
          type="button"
          onClick={() => {
            setQuery('')
            setSection('all')
            setTag('all')
            setFrom(archive.metadata.archive_start)
            setTo(archive.metadata.archive_end)
          }}
        >
          Reset filters
        </button>
      </div>

      <p className="feed-count">
        {filtered.length} of {dispatches.length} dispatches
      </p>
      {filtered.length === 0 ? (
        <div className="empty">No dispatches match the current filters.</div>
      ) : (
        <div className="story-list">
          {filtered.map((story) => (
            <StoryRow key={story.id} story={story} onOpen={onOpen} />
          ))}
        </div>
      )}
      </div>
      <XComms />
    </section>
  )
}
