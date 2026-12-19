import { useMemo, useState } from 'react'
import { StoryRow } from '../components/StoryRow'
import { dispatches } from '../data'
import type { TechBeat } from '../data/types'

interface Props {
  onOpen: (id: string) => void
}

const BEATS: Array<TechBeat | 'all'> = ['all', 'telecom', 'energy', 'space']

const LABELS: Record<TechBeat | 'all', string> = {
  all: 'All systems',
  telecom: 'Telecom',
  energy: 'Energy',
  space: 'Space engineering',
}

export function SystemsView({ onOpen }: Props) {
  const [beat, setBeat] = useState<TechBeat | 'all'>('all')
  const stories = useMemo(() => {
    return dispatches.filter((story) => {
      if (story.section !== 'systems') return false
      if (beat !== 'all' && story.techBeat !== beat) return false
      return true
    })
  }, [beat])

  return (
    <section>
      <div className="section-head">
        <div>
          <h2>Systems</h2>
          <p>Starlink, spectrum, energy hardware, and orbital engineering.</p>
        </div>
      </div>
      <div className="subfilters">
        {BEATS.map((value) => (
          <button
            key={value}
            className="chip"
            type="button"
            aria-pressed={beat === value}
            onClick={() => setBeat(value)}
          >
            {LABELS[value]}
          </button>
        ))}
      </div>
      <p className="feed-count">{stories.length} verified tech dispatches</p>
      <div className="story-list">
        {stories.map((story) => (
          <StoryRow key={story.id} story={story} onOpen={onOpen} />
        ))}
      </div>
    </section>
  )
}
