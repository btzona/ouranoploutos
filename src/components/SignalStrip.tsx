const LINKS = [
  { label: 'SpaceX on X', href: 'https://x.com/SpaceX' },
  { label: 'Elon on X', href: 'https://x.com/elonmusk' },
  { label: 'SPCX Live Chart', href: 'https://www.tradingview.com/chart/?symbol=NASDAQ%3ASPCX' },
  { label: 'SpaceX.com', href: 'https://www.spacex.com' },
  { label: 'NASASpaceflight', href: 'https://www.nasaspaceflight.com' },
  { label: 'Spaceflight Now', href: 'https://spaceflightnow.com' },
  { label: 'Teslarati', href: 'https://www.teslarati.com' },
] as const

export function SignalStrip() {
  return (
    <nav className="signal-strip" aria-label="External signal links">
      <span className="signal-label">EXT //</span>
      {LINKS.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label}
        </a>
      ))}
    </nav>
  )
}
