import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react'
import { ElonHologram } from './components/ElonHologram'
import { SignalStrip } from './components/SignalStrip'
import { StoryModal } from './components/StoryModal'
import { archive, dispatchById, dispatches } from './data'
import { formatPct, formatUsd } from './lib/format'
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
  { id: 'systems', label: 'Systems' },
] as const

type ViewId = (typeof VIEWS)[number]['id']

function parseHash(): { view: ViewId | null; storyId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '')
  const [head, tail] = raw.split('/')
  if (head === 'story' && tail) return { view: null, storyId: tail }
  if (head === 'merger') return { view: 'spcx', storyId: null }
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
      const raw = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '')
      if (raw === 'merger') {
        window.history.replaceState(null, '', '#/spcx')
        setView('spcx')
        setStoryId(null)
        return
      }
      const next = parseHash()
      if (next.view) setView(next.view)
      setStoryId(next.storyId)
    }
    window.addEventListener('hashchange', onHash)
    if (!window.location.hash) window.location.hash = '#/wire'
    else onHash()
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

  const goHome = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (window.location.hash !== '#wire') window.location.hash = '#wire'
    else {
      setView('wire')
      setStoryId(null)
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }, [])

  const story = storyId ? dispatchById.get(storyId) : undefined
  const latest = archive.spcx_stock.latest_price
  const since = archive.spcx_stock.performance_since_nov1.change_pct_from_oct30_close

  const body = useMemo(() => {
    if (view === 'spcx') return <SpcxView onOpen={openStory} />
    if (view === 'orbit') return <OrbitView onOpen={openStory} />
    if (view === 'robotics') return <RoboticsView onOpen={openStory} />
    if (view === 'systems') return <SystemsView onOpen={openStory} />
    return <WireView onOpen={openStory} />
  }, [openStory, view])

  return (
    <div className="app-shell">
      <div className="crt-scan" aria-hidden="true" />

      <div className="telemetry" aria-label="Market and mission telemetry">
        <span className="amber">
          SPCX {formatUsd(latest.close)} ({formatPct(latest.change_pct)} · {formatPct(since)} since Nov 1 · AH{' '}
          {formatUsd(latest.after_hours)})
        </span>
        <span className="cyan">Starship Flight 16: DOUBLE CATCH COMPLETE — Booster 23 &amp; Ship 43 recovered</span>
        <span>AZ $50B campus: appeal deadline Dec 24</span>
        <span>TSLA merger: talks ended Dec 7</span>
        <span className="green">Optimus line commissioned Dec 3</span>
      </div>

      <header className="masthead chamfer">
        <div>
          <a className="masthead-home" href="#wire" onClick={goHome}>
            <p className="kicker">OURANOPLOUTOS // SKY-WEALTH TERMINAL</p>
            <h1>
              <span className="greek-mark">ΟΥΡΑΝΟΠΛΟΥΤΟΣ</span>
              <span className="latin-mark">DISPATCH</span>
            </h1>
          </a>
          <p>
            SpaceX, SPCX, robotics, Musk corporate, merger, and frontier-tech dispatches.
          </p>
        </div>
        <div className="masthead-side">
          <div className="edition">
            <span className="led on" /> Edition close
            <br />
            Dec 22, 2026
            <br />
            {dispatches.length} dispatches
          </div>
          <ElonHologram placement="masthead" />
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

      <SignalStrip />

      <main>{body}</main>

      <footer className="site-footer">
        <p>
          ΟΥΡΑΝΟΠΛΟΥΤΟΣ DISPATCH · OURANOPLOUTOS // SKY-WEALTH TERMINAL. Licensed imagery is public
          domain or Creative Commons; credits sit under each photograph.{' '}
          <span className="footer-cadence">{'Updated Mondays & Thursdays · 8:00 PM MST'}</span>
        </p>
        <ElonHologram />
      </footer>

      {story ? <StoryModal story={story} onClose={closeStory} /> : null}
    </div>
  )
}
