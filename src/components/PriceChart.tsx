import { useMemo, useState } from 'react'
import { CHART_CATALYSTS, archive } from '../data'
import { formatShortDate, formatUsd, formatVolume } from '../lib/format'

const WIDTH = 920
const HEIGHT = 396
const PAD = { top: 28, right: 18, bottom: 92, left: 52 }
export const SPCX_FULL_CHART_URL = 'https://www.tradingview.com/chart/?symbol=NASDAQ%3ASPCX'

function openFullChart() {
  window.open(SPCX_FULL_CHART_URL, '_blank', 'noopener,noreferrer')
}

export function PriceChart() {
  const prices = archive.spcx_stock.daily_prices
  const [active, setActive] = useState<number | null>(null)

  const geometry = useMemo(() => {
    const closes = prices.map((row) => row.close)
    const min = Math.min(...closes) - 2
    const max = Math.max(...closes) + 2
    const maxVol = Math.max(...prices.map((row) => row.volume))
    const innerW = WIDTH - PAD.left - PAD.right
    const priceH = HEIGHT - PAD.top - PAD.bottom
    const volTop = HEIGHT - 86
    const volH = 34

    const x = (index: number) =>
      PAD.left + (prices.length === 1 ? innerW / 2 : (index / (prices.length - 1)) * innerW)
    const y = (close: number) => PAD.top + ((max - close) / (max - min)) * priceH

    const line = prices
      .map((row, index) => `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(2)} ${y(row.close).toFixed(2)}`)
      .join(' ')

    return { min, max, maxVol, x, y, line, volTop, volH, innerW, priceH }
  }, [prices])

  const hover = active !== null ? prices[active] : null

  function indexFromClientX(clientX: number, rect: DOMRect) {
    const ratio = (clientX - rect.left) / rect.width
    const svgX = ratio * WIDTH
    let nearest = 0
    let best = Number.POSITIVE_INFINITY
    prices.forEach((_, index) => {
      const dist = Math.abs(geometry.x(index) - svgX)
      if (dist < best) {
        best = dist
        nearest = index
      }
    })
    return nearest
  }

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="SPCX daily closes and volume, November 2 through December 18, 2026"
        onMouseLeave={() => setActive(null)}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          setActive(indexFromClientX(event.clientX, rect))
        }}
        onClick={openFullChart}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const value = geometry.max - tick * (geometry.max - geometry.min)
          const y = PAD.top + tick * geometry.priceH
          return (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={y}
                y2={y}
                stroke="rgba(236,231,220,0.08)"
              />
              <text
                x={PAD.left - 8}
                y={y + 4}
                textAnchor="end"
                fill="#9a958a"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {value.toFixed(0)}
              </text>
            </g>
          )
        })}

        {prices.map((row, index) => {
          const barH = (row.volume / geometry.maxVol) * geometry.volH
          return (
            <rect
              key={`vol-${row.date}`}
              x={geometry.x(index) - 5}
              y={geometry.volTop + geometry.volH - barH}
              width="10"
              height={barH}
              fill={row.date === '2026-12-18' ? '#ff7a18' : 'rgba(34,211,238,0.35)'}
            />
          )
        })}

        {CHART_CATALYSTS.map((catalyst, catalystIndex) => {
          const index = prices.findIndex((row) => row.date === catalyst.date)
          if (index < 0) return null
          const x = geometry.x(index)
          const labelY = catalystIndex % 2 === 0 ? HEIGHT - 28 : HEIGHT - 12
          return (
            <g key={catalyst.date}>
              <line
                x1={x}
                x2={x}
                y1={PAD.top}
                y2={geometry.volTop + geometry.volH}
                stroke="rgba(245,158,11,0.45)"
                strokeDasharray="3 4"
              />
              <text
                x={x}
                y={labelY}
                textAnchor="middle"
                fill="#f59e0b"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                {catalyst.date.slice(5)}
              </text>
            </g>
          )
        })}

        <path d={geometry.line} fill="none" stroke="#22d3ee" strokeWidth="2.2" />

        {prices.map((row, index) => (
          <circle
            key={row.date}
            cx={geometry.x(index)}
            cy={geometry.y(row.close)}
            r={active === index ? 4.5 : 2.4}
            fill={active === index ? '#f59e0b' : '#ece7dc'}
          />
        ))}

        {active !== null ? (
          <line
            x1={geometry.x(active)}
            x2={geometry.x(active)}
            y1={PAD.top}
            y2={geometry.volTop + geometry.volH}
            stroke="rgba(236,231,220,0.35)"
          />
        ) : null}
      </svg>
      <a
        className="chart-open"
        href={SPCX_FULL_CHART_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        View full chart ↗
      </a>
      {hover && active !== null ? (
        <div
          className="chart-tooltip"
          style={{
            left: `${Math.min(78, Math.max(8, (geometry.x(active) / WIDTH) * 100))}%`,
            top: 12,
          }}
        >
          <div>{formatShortDate(hover.date)}</div>
          <div>Close {formatUsd(hover.close)}</div>
          <div>
            O {formatUsd(hover.open)} H {formatUsd(hover.high)} L {formatUsd(hover.low)}
          </div>
          <div>Vol {formatVolume(hover.volume)}</div>
        </div>
      ) : null}
      <div className="legend">
        <span>Close series · StockAnalysis</span>
        <span>Volume bars</span>
        {CHART_CATALYSTS.map((catalyst) => (
          <span key={catalyst.date}>
            {formatShortDate(catalyst.date)} · {catalyst.detail}
          </span>
        ))}
      </div>
    </div>
  )
}
