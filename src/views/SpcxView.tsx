import { useMemo, useState } from 'react'
import { MergerWatch } from '../components/MergerWatch'
import { PriceChart, SPCX_FULL_CHART_URL } from '../components/PriceChart'
import { StoryRow } from '../components/StoryRow'
import {
  archive,
  calendarEvents,
  calendarBuckets,
  dispatches,
  isPastCalendarStatus,
  isUpcomingCalendarStatus,
} from '../data'
import type { CalendarBucket } from '../data/types'
import {
  formatDate,
  formatMetricMoney,
  formatPct,
  formatUsd,
  formatVolume,
  isSafeHttpUrl,
} from '../lib/format'

interface Props {
  onOpen: (id: string) => void
}

const BUCKETS: Array<CalendarBucket | 'all'> = [
  'all',
  'stock',
  'launch',
  'regulatory',
  'corporate',
  'robotics',
]

const BUCKET_LABELS: Record<CalendarBucket | 'all', string> = {
  all: 'All categories',
  stock: 'Stock / Earnings',
  launch: 'Launch',
  regulatory: 'Regulatory',
  corporate: 'Corporate',
  robotics: 'Robotics',
}

export function SpcxView({ onOpen }: Props) {
  const stock = archive.spcx_stock
  const latest = stock.latest_price
  const metrics = stock.key_metrics
  const perf = stock.performance_since_nov1
  const [bucket, setBucket] = useState<CalendarBucket | 'all'>('all')
  const [when, setWhen] = useState<'all' | 'upcoming' | 'past'>('all')

  const stockStories = dispatches.filter((story) => story.section === 'spcx')

  const events = useMemo(() => {
    return calendarEvents.filter((event) => {
      if (bucket !== 'all' && !calendarBuckets(event).includes(bucket)) return false
      if (when === 'past' && !isPastCalendarStatus(event.status)) return false
      if (when === 'upcoming' && !isUpcomingCalendarStatus(event.status)) return false
      return true
    })
  }, [bucket, when])

  return (
    <section>
      <div className="section-head">
        <div>
          <h2>SPCX Desk</h2>
          <p>{stock.what_spcx_is}</p>
        </div>
      </div>

      <div className="quote-header">
        <div className="panel quote-price hud-frame">
          <div className="ticker">SPCX · NASDAQ · CLASS A</div>
          <strong>{formatUsd(latest.close)}</strong>
          <div className={latest.change >= 0 ? 'up' : 'down'}>
            {latest.change >= 0 ? '+' : '-'}
            {formatUsd(Math.abs(latest.change))} ({formatPct(latest.change_pct)}) ·{' '}
            {formatPct(perf.change_pct_from_oct30_close)} since Nov 1
          </div>
          <p className="note">{latest.as_of}. {latest.note}</p>
        </div>
        <div className="panel">
          <h3>Session tape</h3>
          <p className="note">
            After-hours {formatUsd(latest.after_hours)}
            {latest.after_hours_change_pct !== undefined
              ? ` (${formatPct(latest.after_hours_change_pct)})`
              : ''}
            {latest.after_hours_as_of ? ` · ${latest.after_hours_as_of}` : ''}
          </p>
          <p className="note">
            Day range {formatUsd(latest.day_range[0])} – {formatUsd(latest.day_range[1])}
          </p>
          <p className="note">
            Volume {(latest.volume_dec31 ?? latest.volume_dec30 ?? latest.volume_dec29 ?? latest.volume_dec28 ?? latest.volume_dec24 ?? latest.volume_dec23 ?? latest.volume_dec22 ?? latest.volume_dec18).toLocaleString('en-US')}
          </p>
          <p className="note">
            Window intraday low {formatUsd(perf.period_intraday_low.low)} on {formatDate(perf.period_intraday_low.date)}
          </p>
          <p className="note">
            Lowest close {formatUsd(perf.lowest_close.close)} on {formatDate(perf.lowest_close.date)}
          </p>
          <p className="note">
            Window high {formatUsd(perf.period_intraday_high.high)} on{' '}
            {formatDate(perf.period_intraday_high.date)}
          </p>
        </div>
      </div>

      <div className="metrics">
        <div className="metric"><span>Market cap</span><b>{metrics.market_cap}</b></div>
        <div className="metric"><span>IPO price</span><b>{formatUsd(metrics.ipo_price)}</b></div>
        <div className="metric"><span>Vs IPO</span><b>{formatPct(perf.vs_ipo_price_pct)}</b></div>
        <div className="metric">
          <span>52-week range</span>
          <b>
            {formatUsd(metrics.fifty_two_week_range[0])} – {formatUsd(metrics.fifty_two_week_range[1])}
          </b>
        </div>
        <div className="metric"><span>Forward P/E</span><b>{metrics.forward_pe}</b></div>
        <div className="metric"><span>Analyst consensus</span><b>{metrics.analyst_consensus}</b></div>
        <div className="metric"><span>Avg target</span><b>{formatUsd(metrics.avg_price_target)}</b></div>
        <div className="metric"><span>TTM revenue</span><b>{metrics.revenue_ttm}</b></div>
        <div className="metric"><span>Shares out</span><b>{metrics.shares_outstanding}</b></div>
        <div className="metric">
          <span>TTM net income</span>
          <b>{formatMetricMoney(metrics.net_income_ttm_stockanalysis)}</b>
        </div>
        <div className="metric"><span>Last earnings</span><b>{metrics.last_reported_earnings}</b></div>
        <div className="metric"><span>Next earnings</span><b>{metrics.next_earnings}</b></div>
      </div>

      <div className="panel">
        <h3>Q3 2026 baseline</h3>
        <p className="note">{stock.q3_2026_results_context.note}</p>
        <div className="metrics">
          <div className="metric"><span>Q3 revenue</span><b>{stock.q3_2026_results_context.revenue}</b></div>
          <div className="metric"><span>Q3 net income</span><b>{stock.q3_2026_results_context.net_income}</b></div>
          <div className="metric"><span>Adj. EBITDA</span><b>{stock.q3_2026_results_context.adjusted_ebitda}</b></div>
          <div className="metric">
            <span>Starlink subscribers</span>
            <b>{stock.q3_2026_results_context.starlink_consumer_subscribers}</b>
          </div>
        </div>
        <p className="note">
          StockAnalysis TTM net income {formatMetricMoney(metrics.net_income_ttm_stockanalysis)}; Q3 alone showed{' '}
          {stock.q3_2026_results_context.net_income}. Definitions and periods differ.
        </p>
      </div>

      <div className="panel hud-frame">
        <div className="chart-toolbar">
          <h3>Daily closes and volume · Nov 2 – Dec 31</h3>
          <a
            className="btn chart-full"
            href={SPCX_FULL_CHART_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            VIEW FULL CHART ↗
          </a>
        </div>
        <PriceChart />
        <p className="note">
          {perf.trading_sessions} sessions. Nov 30 close {formatUsd(perf.nov30_close)}. From Nov 2 close:{' '}
          {formatPct(perf.change_pct_from_nov2_close)}. Volume on Dec 31:{' '}
          {formatVolume(latest.volume_dec31 ?? latest.volume_dec30 ?? latest.volume_dec29 ?? latest.volume_dec28 ?? latest.volume_dec24 ?? latest.volume_dec23 ?? latest.volume_dec22 ?? latest.volume_dec18)}.
        </p>
      </div>

      <MergerWatch onOpen={onOpen} />

      <div className="panel">
        <h3>SPCX stock news</h3>
        <div className="story-list">
          {stockStories.map((story) => (
            <StoryRow key={story.id} story={story} onOpen={onOpen} />
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>SPCX & SpaceX calendar</h3>
        <div className="cal-filters">
          {BUCKETS.map((value) => (
            <button
              key={value}
              className="chip"
              type="button"
              aria-pressed={bucket === value}
              onClick={() => setBucket(value)}
            >
              {BUCKET_LABELS[value]}
            </button>
          ))}
        </div>
        <div className="cal-filters">
          {(['all', 'upcoming', 'past'] as const).map((value) => (
            <button
              key={value}
              className="chip"
              type="button"
              aria-pressed={when === value}
              onClick={() => setWhen(value)}
            >
              {value === 'all' ? 'All dates' : value === 'upcoming' ? 'Upcoming' : 'Past'}
            </button>
          ))}
        </div>
        <p className="feed-count">{events.length} of {calendarEvents.length} events</p>
        {events.map((event) => (
          <article key={`${event.date}-${event.event}`} className="cal-row">
            <div className="story-date">{event.date}</div>
            <div>
              <strong>{event.event}</strong>
              <div className="meta-line">
                <span>{event.type}</span>
                <span className="badge">{event.status}</span>
              </div>
            </div>
            {isSafeHttpUrl(event.source_url) ? (
              <a href={event.source_url} target="_blank" rel="noopener noreferrer">
                Source
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  )
}
