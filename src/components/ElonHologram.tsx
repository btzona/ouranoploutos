import { useState } from 'react'

const STATUS_LINES = [
  'SIGNAL // ELON.EXE',
  'ORBITAL WEALTH: NOMINAL',
  'CHOPSTICKS: ARMED',
  'MARS ETA: SOON™',
  'OPTIMUS: FOLDING SHIRTS',
] as const

export function ElonHologram({ placement = 'footer' }: { placement?: 'footer' | 'masthead' }) {
  const [index, setIndex] = useState(0)
  const status = STATUS_LINES[index]
  const placeLabel = placement === 'masthead' ? 'Header' : 'Footer'

  return (
    <button
      type="button"
      className={`elon-holo elon-holo-${placement}`}
      onClick={() => setIndex((current) => (current + 1) % STATUS_LINES.length)}
      aria-label={`${placeLabel} hologram status: ${status}. Click to cycle.`}
    >
      <span className="holo-frame">
        <span className="holo-portrait">
          <img
            src={`${import.meta.env.BASE_URL}elon-hologram.jpg`}
            alt="Elon Musk at the U.S. Air Force Academy, 2022"
          />
        </span>
        <span className="holo-bracket tl" />
        <span className="holo-bracket tr" />
        <span className="holo-bracket bl" />
        <span className="holo-bracket br" />
      </span>
      <span className="holo-caption" aria-live="polite">
        {status}
      </span>
      <span className="holo-credit">PD · USAF 2022</span>
    </button>
  )
}
