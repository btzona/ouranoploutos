import { useCallback, useEffect, useMemo, useState } from 'react'
import { ElonHologram } from './components/ElonHologram'
import { MatrixRain } from './components/MatrixRain'
import { StoryModal } from './components/StoryModal'
import { archive, dispatchById, dispatches } from './data'
import { formatPct, formatUsd } from './lib/format'
import { MergerView } from './views/MergerView'
import { OrbitView } from './views/OrbitView'
import { RoboticsView } from './views/RoboticsView'
import { SpcxView } from './views/SpcxView'
import { SystemsView } from './views/SystemsView'
import { WireView } from './views/WireView'

const VIEWS = [
  { id: 'wire', label: 'Wire' },
  { id: 'spcx', label: 'SPCX' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'merger', label: 'Merger' },
  { id: 'systems', label: 'Systems' },
] as const

type ViewId = (typeof VIEWS)[number]['id']

function parseHash(): { view: ViewId | null; storyId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [head, tail] = raw.split('/')
  if (head === 'story' && tail) return { view: null, storyId: tail }
  if (VIEWS.some((item) => item.id === head)) {
    return { view: head as ViewId, storyId: null }
  }
  return { view: 'wire', storyId: null }
}

export default function App() {
  const initial = typeof window === 'undefined' ? { view: 'wire' as ViewId, storyId: null } : parseHash()
  const [view, setView] = useState<ViewId>(initial.view ?? 'wire')
  const [storyId, setStoryId] = useState<string | null>(initial.storyId)

  useEffect(() => {
    const onHash = () => {
      const next = parseHash()
      if (next.view) setView(next.view)
      setStoryId(next.storyId)
    }
    window.addEventListener('hashchange', onHash)
    if (!window.location.hash) window.location.hash = '#/wire'
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const openStory = useCallback((id: string) => {
    window.location.hash = `#/story/${id}`
  }, [])

  const closeStory = useCallback(() => {
    window.location.hash = `#/${view}`
  }, [view])

  const go = useCallback((next: ViewId) => {
    window.location.hash = `#/${next}`
  }, [])

  const story = storyId ? dispatchById.get(storyId) : undefined
  const latest = archive.spcx_stock.latest_price
  const since = archive.spcx_stock.performance_since_nov1.change_pct_from_oct30_close

  const body = useMemo(() => {
    if (view === 'spcx') return <SpcxView onOpen={openStory} />
    if (view === 'orbit') return <OrbitView onOpen={openStory} />
    if (view === 'robotics') return <RoboticsView onOpen={openStory} />
    if (view === 'merger') return <MergerView onOpen={openStory} />
    if (view === 'systems') return <SystemsView onOpen={openStory} />
    return <WireView onOpen={openStory} />
  }, [openStory, view])

  return (
    <div className="app-shell">
      <MatrixRain />
      <div className="crt-scan" aria-hidden="true" />

      <div className="telemetry" aria-label="Market and mission telemetry">
        <span className="amber">
          SPCX {formatUsd(latest.close)} ({formatPct(latest.change_pct)} · {formatPct(since)} since Nov 1)
        </span>
        <span className="cyan">Starship Flight 16: Dec 20 double catch</span>
        <span>TSLA merger: talks ended Dec 7</span>
        <span className="green">Optimus line commissioned Dec 3</span>
        <span>Archive: Nov 1 – Dec 19, 2026</span>
      </div>

      <header className="masthead chamfer">
        <div>
          <p className="kicker">OURANOPLOUTOS // SKY-WEALTH TERMINAL</p>
          <h1>
            <span className="greek-mark">ΟΥΡΑΝΟΠΛΟΥΤΟΣ</span>
            <span className="latin-mark">DISPATCH</span>
          </h1>
          <p>
            Verified SpaceX, SPCX, robotics, Musk corporate, merger, and frontier-tech dispatches.
            Figures, dates, and sources come only from the Nov 1–Dec 19, 2026 archives.
          </p>
        </div>
        <div className="edition">
          <span className="led on" /> Edition close
          <br />
          Dec 19, 2026
          <br />
          {dispatches.length} dispatches
        </div>
      </header>

      <nav className="nav" aria-label="Primary">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={view === item.id ? 'page' : undefined}
            onClick={() => go(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main>{body}</main>

      <footer className="site-footer">
        <p>
          ΟΥΡΑΝΟΠΛΟΥΤΟΣ DISPATCH · OURANOPLOUTOS // SKY-WEALTH TERMINAL. Data compiled{' '}
          {archive.metadata.compiled_on}. Licensed imagery is public domain or Creative Commons;
          credits sit under each photograph.
        </p>
        <ElonHologram />
      </footer>

      {story ? <StoryModal story={story} onClose={closeStory} /> : null}
    </div>
  )
}
