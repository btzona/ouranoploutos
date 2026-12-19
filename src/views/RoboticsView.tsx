import { useMemo, useState } from 'react'
import { LicensedImage } from '../components/LicensedImage'
import { StoryRow } from '../components/StoryRow'
import {
  ROBOTICS_BEAT_LABELS,
  dispatches,
  imageById,
  imageForStory,
  roboticsArchive,
} from '../data'
import type { RoboticsBeat } from '../data/types'
import { isSafeHttpUrl } from '../lib/format'

interface Props {
  onOpen: (id: string) => void
}

const FILTERS: Array<RoboticsBeat | 'all'> = [
  'all',
  'tesla_optimus',
  'spacex_aerospace_robotics',
  'competitive_context',
]

export function RoboticsView({ onOpen }: Props) {
  const [beat, setBeat] = useState<RoboticsBeat | 'all'>('all')
  const stories = useMemo(() => {
    return dispatches.filter((story) => {
      if (story.section !== 'robotics') return false
      if (beat !== 'all' && story.roboticsBeat !== beat) return false
      return true
    })
  }, [beat])

  const optimus = dispatches.find((story) => story.id === 'robo-07')
  const catchStory = dispatches.find((story) => story.id === 'robo-02')
  const optimusImage = optimus ? imageForStory(optimus.id) : undefined
  const catchImage = catchStory ? imageForStory(catchStory.id) : undefined

  return (
    <section>
      <div className="section-head">
        <div>
          <p className="kicker">Desk 04 · actuators, catches, humanoids</p>
          <h2>Robotics</h2>
          <p>Tesla Optimus production, SpaceX tower robotics, and competitor context.</p>
        </div>
        <div className="led-row" aria-hidden="true">
          <span className="led on" />
          <span className="led" />
          <span className="led on" />
        </div>
      </div>

      <div className="robotics-hero">
        {optimus ? (
          <button className="hero-card hud-frame chamfer" type="button" onClick={() => onOpen(optimus.id)}>
            <div className="hero-copy">
              <div className="meta-line">
                <span className="led on" />
                <span>Optimus line</span>
                <span>{optimus.date}</span>
              </div>
              <h3>{optimus.title}</h3>
              <p className="note">{optimus.summary_original}</p>
            </div>
            {optimusImage ? <LicensedImage image={optimusImage} variant="hero" /> : null}
            <p className="photo-credit">
              Archival NASA humanoid photo. No openly licensed Tesla Optimus image is in the verified set.
            </p>
          </button>
        ) : null}
        {catchStory ? (
          <button className="hero-card hud-frame chamfer" type="button" onClick={() => onOpen(catchStory.id)}>
            <div className="hero-copy">
              <div className="meta-line">
                <span className="led on" />
                <span>Flight 15 catch</span>
                <span>{catchStory.date}</span>
              </div>
              <h3>{catchStory.title}</h3>
              <p className="note">{catchStory.summary_original}</p>
            </div>
            {catchImage ? <LicensedImage image={catchImage} /> : null}
            <p className="photo-credit">
              Licensed catch photo is from Flight 5, October 2024. No freely licensed photo of the Nov 14, 2026 ship catch was in the verified set.
            </p>
          </button>
        ) : null}
      </div>

      <div className="panel chamfer">
        <h3>Robotics milestone tracker</h3>
        <div className="milestone-strip">
          {roboticsArchive.calendar.map((event) => (
            <article key={`${event.date}-${event.event}`} className="milestone">
              <div className="story-date">{event.date}</div>
              <strong>{event.event}</strong>
              <div className="meta-line">
                <span className={`led ${event.status === 'past' ? '' : 'on'}`} />
                <span>{event.status}</span>
              </div>
              {isSafeHttpUrl(event.source_url) ? (
                <a href={event.source_url} target="_blank" rel="noopener noreferrer">
                  Source
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </div>

      <div className="subfilters">
        {FILTERS.map((value) => (
          <button
            key={value}
            className="chip"
            type="button"
            aria-pressed={beat === value}
            onClick={() => setBeat(value)}
          >
            {value === 'all' ? 'All Robotics' : ROBOTICS_BEAT_LABELS[value]}
          </button>
        ))}
      </div>
      <p className="feed-count">{stories.length} of {roboticsArchive.stories.robotics.length} verified robotics dispatches</p>
      <div className="story-list">
        {stories.map((story) => (
          <StoryRow key={story.id} story={story} onOpen={onOpen} />
        ))}
      </div>

      <div className="panel chamfer">
        <h3>Licensed robotics imagery</h3>
        <div className="image-strip">
          {roboticsArchive.licensed_images.map((image) => (
            <LicensedImage key={image.id} image={imageById(image.id)} />
          ))}
        </div>
        {roboticsArchive.gaps_and_caveats.slice(0, 3).map((note) => (
          <p key={note} className="note">{note}</p>
        ))}
      </div>
    </section>
  )
}
