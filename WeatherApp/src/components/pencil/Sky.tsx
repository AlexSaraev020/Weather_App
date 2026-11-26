import React, { useMemo } from 'react'
import { mulberry32 } from './sketch'

/* The full-bleed scene behind everything. Which layers are visible is decided by
   [data-condition] in pencil.css, so this component draws all of them once and
   lets the palette switch them on. Positions come from a fixed seed so the sky
   does not reshuffle every time a card re-renders. */

const CLOUDS: [number, number, number, number, number][] = [
  [8, 420, 120, .55, 96], [22, 300, 90, .42, 132], [38, 520, 150, .5, 74],
  [58, 260, 80, .34, 150], [74, 380, 110, .46, 110],
]

const FOG: [number, number, number][] = [[14, 38, 0], [44, 26, -8], [70, 46, -19]]

function rayPath() {
  let d = ''
  for (let i = 0; i < 12; i++) {
    const a = i * 30 + (i % 3) * 2.5
    const r1 = 74 + (i % 4) * 3, r2 = 96 + (i % 5) * 7
    const rad = a * Math.PI / 180
    d += `M${(Math.cos(rad) * r1).toFixed(1)} ${(Math.sin(rad) * r1).toFixed(1)}` +
      `L${(Math.cos(rad) * r2).toFixed(1)} ${(Math.sin(rad) * r2).toFixed(1)}`
  }
  return d
}

export const Sky: React.FC = () => {
  const rays = useMemo(rayPath, [])

  const stars = useMemo(() => {
    const r = mulberry32(4242)
    return Array.from({ length: 90 }, (_, i) => (
      <span key={i} className="star" style={{
        left: `${(r() * 100).toFixed(2)}%`, top: `${(r() * 72).toFixed(2)}%`,
        '--d': `${(2.4 + r() * 4).toFixed(2)}s`, '--dl': `${(-r() * 6).toFixed(2)}s`,
      } as React.CSSProperties} />
    ))
  }, [])

  const drops = useMemo(() => {
    const r = mulberry32(7301)
    return Array.from({ length: 18 }, (_, i) => (
      <i key={i} style={{
        left: `${(r() * 100).toFixed(2)}%`,
        '--h': `${(12 + r() * 18).toFixed(0)}px`, '--t': `${(0.85 + r() * 0.8).toFixed(2)}s`,
        '--dl': `${(-r() * 2).toFixed(2)}s`,
      } as React.CSSProperties} />
    ))
  }, [])

  const flakes = useMemo(() => {
    const r = mulberry32(90210)
    return Array.from({ length: 46 }, (_, i) => (
      <span key={i} className="flake" style={{
        left: `${(r() * 100).toFixed(2)}%`,
        '--s': `${(4 + r() * 8).toFixed(1)}px`, '--t': `${(9 + r() * 14).toFixed(1)}s`,
        '--dl': `${(-r() * 18).toFixed(1)}s`, '--x': `${(r() * 70 - 35).toFixed(0)}px`,
      } as React.CSSProperties} />
    ))
  }, [])

  return (
    <div className="sky" aria-hidden="true">
      <div className="layer grad" />
      <div className="layer photo" />
      <div className="layer scrim" />
      <div className="layer sun">
        <div className="sun-glow" />
        <svg className="sun-rays" viewBox="-120 -120 240 240" focusable="false">
          <g><path d={rays} fill="none" stroke="var(--glow)" strokeWidth="3" strokeLinecap="round" opacity=".55" filter="url(#pw)" /></g>
        </svg>
        <div className="sun-core" />
      </div>
      <div className="layer moon" />
      <div className="layer stars">{stars}</div>
      <div className="layer clouds">
        {CLOUDS.map(([top, w, h, op, t], i) => (
          <div key={i} className="cloud" style={{
            top: `${top}%`, '--w': `${w}px`, '--h': `${h}px`,
            '--cl': `rgba(255,255,255,${op})`, '--t': `${t}s`, '--dl': `${-i * 23}s`,
          } as React.CSSProperties} />
        ))}
      </div>
      <div className="layer dim-top" />
      <div className="layer rain">{drops}</div>
      <div className="layer snowfield">{flakes}</div>
      <div className="layer fog">
        {FOG.map(([y, t, dl], i) => (
          <i key={i} style={{ '--y': `${y}%`, '--t': `${t}s`, '--dl': `${dl}s` } as React.CSSProperties} />
        ))}
      </div>
      <div className="layer flash" />
      <div className="layer sheen" />
      <div className="layer vignette" />
      <div className="layer grain" />
    </div>
  )
}
