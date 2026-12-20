import { useEffect, useRef } from 'react'

const PHOSPHOR = '#39ff14'
const HEAD = '#eafff0'
const GOLD = '#ffe7a3'
const GOLD_GLOW = '#f5d76e'

function glyphFor(index: number, step: number, y: number): string {
  const tick = Math.floor(y)
  const roll = Math.abs(index * 17 + step * 31 + tick * 13) % 100
  if (roll < 7) return '$'
  return (index + step + tick) % 2 === 0 ? '0' : '1'
}

interface Column {
  y: number
  speed: number
  size: number
  trail: number
}

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let columns: Column[] = []
    let width = 0
    let height = 0
    const gap = 14

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.max(24, Math.ceil(width / gap))
      columns = Array.from({ length: count }, (_, index) => ({
        y: Math.random() * height,
        speed: 0.7 + (index % 4) * 0.35 + Math.random() * 0.4,
        size: index % 2 === 0 ? 15 : 12,
        trail: 8 + (index % 6),
      }))
    }

    const drawStatic = () => {
      context.fillStyle = '#030605'
      context.fillRect(0, 0, width, height)
      context.font = '13px "IBM Plex Mono", monospace'
      for (let x = 6; x < width; x += 16) {
        for (let y = 14; y < height; y += 18) {
          const glyph = glyphFor(x, y, x + y)
          context.fillStyle =
            glyph === '$'
              ? 'rgba(255, 226, 150, 0.62)'
              : (x + y) % 5 === 0
                ? 'rgba(57,255,20,0.38)'
                : 'rgba(0,255,65,0.2)'
          context.fillText(glyph, x, y)
        }
      }
    }

    const draw = () => {
      context.fillStyle = 'rgba(3, 6, 5, 0.12)'
      context.fillRect(0, 0, width, height)
      columns.forEach((column, index) => {
        const x = index * gap + 2
        context.font = `${column.size}px "IBM Plex Mono", monospace`
        for (let step = column.trail; step >= 0; step -= 1) {
          const y = column.y - step * column.size
          if (y < -20 || y > height + 20) continue
          const glyph = glyphFor(index, step, column.y)
          const fade = 1 - step / (column.trail + 1)
          if (glyph === '$') {
            context.shadowColor = GOLD_GLOW
            context.shadowBlur = step === 0 ? 14 : 6
            context.fillStyle =
              step === 0 ? GOLD : `rgba(255, 226, 150, ${0.46 + fade * 0.42})`
          } else if (step === 0) {
            context.shadowColor = PHOSPHOR
            context.shadowBlur = 10
            context.fillStyle = HEAD
          } else {
            context.shadowBlur = 0
            context.fillStyle =
              index % 2 === 0
                ? `rgba(0, 255, 65, ${0.18 + fade * 0.7})`
                : `rgba(57, 255, 20, ${0.16 + fade * 0.62})`
          }
          context.fillText(glyph, x, y)
        }
        context.shadowBlur = 0
        column.y += column.speed * 2.2
        if (column.y - column.trail * column.size > height && Math.random() > 0.96) {
          column.y = -Math.random() * 120
          column.trail = 8 + Math.floor(Math.random() * 8)
        }
      })
      frame = window.requestAnimationFrame(draw)
    }

    resize()
    if (reduced) {
      drawStatic()
    } else {
      context.fillStyle = '#030605'
      context.fillRect(0, 0, width, height)
      frame = window.requestAnimationFrame(draw)
    }

    const onResize = () => {
      resize()
      if (reduced) drawStatic()
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} className="matrix-rain" aria-hidden="true" />
}
