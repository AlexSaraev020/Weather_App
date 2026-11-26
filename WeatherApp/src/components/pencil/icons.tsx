import React from 'react'
import type { CondKey } from '../actions/wmo'

/* Pencil-stroke weather glyphs, 24x24, drawn with currentColor so the CSS that
   owns the condition palette decides what they look like. */

export type GlyphName = CondKey | 'search' | 'pin'

const GLYPH: Record<GlyphName, string> = {
  'clear-day': '<circle cx="12" cy="12" r="4.6"/><path d="M12 3.1v2.3M12 18.7l.1 2.2M3.2 12h2.2M18.6 12.1h2.3M5.9 5.8l1.6 1.6M16.4 16.4l1.7 1.7M18.2 6l-1.7 1.6M5.8 18.1l1.7-1.6"/>',
  'clear-night': '<path d="M16.4 4.6a7.4 7.4 0 1 0 3.1 8.9 6 6 0 0 1-3.1-8.9z"/><path d="M6.2 5.1l.6 1.5M4 8.4l1.6.5M8.9 3.4l.4 1.4"/>',
  partly: '<path d="M8.3 6.1l.1 2M4.2 9.9l2 .1M6.2 4.1l1.4 1.4"/><path d="M7.5 17.7h8.3a3.3 3.3 0 0 0 .4-6.6 4.8 4.8 0 0 0-9.3 1.1 3 3 0 0 0 .6 5.5z"/>',
  overcast: '<path d="M7.2 13.4h8.1a3.1 3.1 0 0 0 .4-6.2 4.5 4.5 0 0 0-8.8 1 2.9 2.9 0 0 0 .3 5.2z"/><path d="M5.1 19.1h11.6a2.7 2.7 0 0 0 .3-5.4 4 4 0 0 0-7.7.8 2.5 2.5 0 0 0-.2 4.6z"/>',
  rain: '<path d="M7.4 13.6h8.2a3.2 3.2 0 0 0 .4-6.4 4.7 4.7 0 0 0-9.1 1.1 3 3 0 0 0 .5 5.3z"/><path d="M8.4 16.6l-1.2 3.2M12.3 16.6l-1.2 3.6M16.2 16.6l-1.2 3.1"/>',
  sleet: '<path d="M7.4 13.4h8.2a3.2 3.2 0 0 0 .4-6.4 4.7 4.7 0 0 0-9.1 1.1 3 3 0 0 0 .5 5.3z"/><path d="M8.4 16.6l-1.2 3.2M12.3 16.6l-1.2 3.6M16.2 16.6l-1.2 3.1M10.4 17.4l1.8 1.8"/>',
  snow: '<path d="M7.4 13.2h8.2a3.2 3.2 0 0 0 .4-6.4 4.7 4.7 0 0 0-9.1 1.1 3 3 0 0 0 .5 5.3z"/><path d="M8.2 17.1v3.4M6.5 18.8h3.4M6.9 17.5l2.6 2.6M9.5 17.5l-2.6 2.6M15.4 17.1v3.4M13.7 18.8h3.4"/>',
  fog: '<path d="M4.1 8.4c2.6-1 5.2 1 7.8 0s5.1 1 7.9 0"/><path d="M3.6 12.3c2.8-1.1 5.4 1 8.1 0s5 1 8 -.2"/><path d="M4.4 16.2c2.5-1 5 1 7.6 0s4.9 1 7.5-.1"/><path d="M5.2 20c2.3-.9 4.6.9 6.9 0s4.4.9 6.6-.1"/>',
  thunder: '<path d="M7.4 13.1h8.2a3.2 3.2 0 0 0 .4-6.4 4.7 4.7 0 0 0-9.1 1.1 3 3 0 0 0 .5 5.3z"/><path d="M12.9 14.1l-3.4 4.4h3.1l-1.4 4.1 4.4-5.4h-3.2l1.6-3.1z"/>',
  search: '<path d="M10.6 3.4a6.9 6.9 0 0 1 2.4 13.2 6.9 6.9 0 0 1-2.6.4A6.7 6.7 0 0 1 4 10.6a6.6 6.6 0 0 1 6.6-7.2z"/><path d="M16.2 16.1l4.6 4.5"/>',
  pin: '<path d="M12 21.2c.4-.6 6.3-6.4 6.3-10.6A6.3 6.3 0 0 0 5.7 10.5c0 4.2 5.9 10.1 6.3 10.7z"/><circle cx="12" cy="10.4" r="2.4"/>',
}

export const Glyph: React.FC<{ name: GlyphName; size?: number; cls?: string }> =
  ({ name, size = 24, cls }) => (
    <svg
      className={`od-icon${cls ? ` ${cls}` : ''}`}
      viewBox="0 0 24 24"
      style={{ '--od-icon-size': `${size}px` } as React.CSSProperties}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{
        __html: `<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${GLYPH[name] ?? GLYPH.partly}</g>`,
      }}
    />
  )

/* A marginal note in the hand of whoever drew the sheet. */
