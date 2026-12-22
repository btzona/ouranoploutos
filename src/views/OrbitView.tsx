import { useEffect, useMemo, useState } from 'react'
import { LicensedImage } from '../components/LicensedImage'
import { StoryRow } from '../components/StoryRow'
import { archive, dispatches, flight16, imageById } from '../data'
import { isSafeHttpUrl, matchesQuery } from '../lib/format'

interface Props {
  onOpen: (id: string) => void
}

const SHIP_CATCH_AT = new Date('2026-12-22T19:45:00Z')

function remaining(target: Date) {
  const delta = Math.max(0, target.getTime() - Date.now())
  const days = Math.floor(delta / 86_400_000)
  const hours = Math.floor((delta % 86_400_000) / 3_600_000)
  const minutes = Math.floor((delta % 3_600_000) / 60_000)
  const seconds = Math.floor((delta % 60_000) / 1000)
  return { days, hours, minutes, seconds, done: delta === 0 }
}

export function OrbitView({ onOpen }: Props) {
  const [query, setQuery] = useState('')
  const [vehicle, setVehicle] = useState('all')
  const [clock, setClock] = useState(() => remaining(SHIP_CATCH_AT))
  const rocketStories = dispatches.filter((story) => story.section === 'orbit')
  const flightStory = dispatches.find((story) => story.id === 'rkt-13')

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(remaining(SHIP_CATCH_AT))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const completed = useMemo(() => {
    return archive.launch_manifest.completed_nov1_dec19.filter((launch) => {
      if (vehicle !== 'all' && !launch.vehicle.toLowerCase().includes(vehicle)) return false
      const blob = `${launch.mission} ${launch.vehicle} ${launch.site} ${launch.outcome} ${launch.date_utc}`
      return matchesQuery(blob, query)
    })
  }, [query, vehicle])

  return (
    <section>
      <div className="section-head">
        <div>
          <h2>Orbit</h2>
          <p>Starship, Falcon, and the Nov 1–Dec 21 launch log.</p>
        </div>
      </div>

      <div className="countdown">
        <div className="panel hud-frame">
          <div className="meta-line">
            <span>Mission brief</span>
            <span>Starship Flight 16</span>
          </div>
          <h3>In flight — Booster 23 caught Dec 21</h3>
          <p>
            IN FLIGHT — BOOSTER 23 CAUGHT DEC 21; SHIP 43 CATCH TARGETED TUE DEC 22 ~12:45 PM MST
            (19:45 UTC)
          </p>
          <p className="note">
            Sun Dec 20 scrub for a ground-side propellant leak. Mon Dec 21 liftoff ~2:14 PM MST.
            Mechazilla caught Booster 23 at 2:21 PM MST. 24 Starlink V3 satellites deployed at 3:30 PM
            MST.
          </p>
          {flight16 ? (
            <p className="note">
              Next: {flight16.date} · {flight16.time} · {flight16.site} · {flight16.status}
            </p>
          ) : null}
          <div className="countdown-clock" aria-live="polite">
            <div><b>{clock.days}</b><span>Days</span></div>
            <div><b>{clock.hours}</b><span>Hours</span></div>
            <div><b>{clock.minutes}</b><span>Min</span></div>
            <div><b>{clock.seconds}</b><span>Sec</span></div>
          </div>
          <p className="note">
            Countdown targets the verified Ship 43 catch window, about 19:45 UTC on Dec 22, 2026, only
            if flight controllers clear the ship to return.
            {clock.done ? ' Window open or elapsed; check the source for the live call.' : ''}
          </p>
          {flightStory ? (
            <button className="btn" type="button" onClick={() => onOpen(flightStory.id)}>
              Open Flight 16 brief
            </button>
          ) : null}
        </div>
        <div className="panel">
          <LicensedImage image={imageById('img-07')} variant="hero" />
          <p className="note">
            Archival catch photo from Flight 5, October 2024. No freely licensed image of the Nov 14,
            2026 ship catch was in the verified set.
          </p>
        </div>
      </div>

      <div className="panel">
        <h3>Upcoming manifest</h3>
        {archive.launch_manifest.upcoming.map((launch) => (
          <article key={`${launch.date}-${launch.mission}`} className="launch-row">
            <div className="story-date">{launch.date}</div>
            <div>
              <strong>{launch.mission}</strong>
              <div className="meta-line">
                <span>{launch.vehicle}</span>
                <span>{launch.site}</span>
                <span>{launch.time}</span>
              </div>
              <p className="note">{launch.status}{launch.note ? ` · ${launch.note}` : ''}</p>
            </div>
            {isSafeHttpUrl(launch.source_url) ? (
              <a href={launch.source_url} target="_blank" rel="noopener noreferrer">
                Source
              </a>
            ) : null}
          </article>
        ))}
      </div>

      <div className="panel">
        <h3>Completed launch log</h3>
        <div className="filters" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
          <input
            className="search-inline"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search mission, site, outcome"
            aria-label="Search completed launches"
          />
          <select
            value={vehicle}
            onChange={(event) => setVehicle(event.target.value)}
            aria-label="Filter launches by vehicle"
          >
            <option value="all">All vehicles</option>
            <option value="falcon 9">Falcon 9</option>
            <option value="starship">Starship</option>
          </select>
        </div>
        <p className="feed-count">
          {completed.length} of {archive.launch_manifest.completed_nov1_dec19.length} completed launches
        </p>
        {completed.length === 0 ? (
          <div className="empty">No completed launches match the current filters.</div>
        ) : null}
        {completed.map((launch) => (
          <article key={`${launch.date_utc}-${launch.mission}`} className="launch-row">
            <div className="story-date">
              {launch.date_utc}
              <div>{launch.time_utc} UTC</div>
            </div>
            <div>
              <strong>{launch.mission}</strong>
              <div className="meta-line">
                <span>{launch.vehicle}</span>
                <span>{launch.site}</span>
              </div>
              <p className="note">{launch.outcome}{launch.note ? ` · ${launch.note}` : ''}</p>
            </div>
            {isSafeHttpUrl(launch.source_url) ? (
              <a href={launch.source_url} target="_blank" rel="noopener noreferrer">
                Source
              </a>
            ) : null}
          </article>
        ))}
        {archive.launch_manifest.notes.map((note) => (
          <p key={note} className="note">{note}</p>
        ))}
      </div>

      <div className="panel">
        <h3>Rocket and hardware dispatches</h3>
        <div className="story-list">
          {rocketStories.map((story) => (
            <StoryRow key={story.id} story={story} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  )
}
