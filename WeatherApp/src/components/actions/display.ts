/* Turning the numbers into something a person reads. Pure functions, no state —
   the components do the layout, these do the words. Colours live in theme.ts. */

// the self-check runs this file through node directly, so the import that
// carries a value (not just a type) needs the extension tsc already allows
import { conditionKey } from './wmo.ts'

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

/* Open-Meteo gives the bearing the wind blows FROM, in degrees. */
export const compass = (deg: number) => POINTS[Math.round(deg / 45) % 8]

/* A real minus sign, not the hyphen the browser would give you. Rounded first,
   because −0.4° is not a thing a person writes. */
export const deg = (v: number) => { const n = Math.round(v); return `${n < 0 ? '−' : ''}${Math.abs(n)}°` }

export const hourLabel = (iso: string) => iso.slice(11, 16)

/* Daily rows carry plain dates; noon keeps them on the right calendar day in
   any browser timezone. */
export const weekday = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en', { weekday: 'short' })

export const monthDay = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en', { day: 'numeric', month: 'short' })

export const peakRisk = <T extends { time: string; precipProb: number }>(hours: T[]) =>
  hours.reduce((a, b) => (b.precipProb > a.precipProb ? b : a), hours[0])

/* Open-Meteo's precipitation probability counts snow and sleet too, so the page
   has to call the falling thing by the name the sky at that hour is showing. */
export const WET = 40
export const fallName = (code: number) => {
  const k = conditionKey(code)
  return k === 'snow' || k === 'sleet' ? 'snow' : 'rain'
}

/* shortcut: night is judged by the clock (18:00–07:00), not by this place's own
   sunrise and sunset. Upgrade when the strip spans more than one day. */
export const isNight = (iso: string) => {
  const hh = +iso.slice(11, 13)
  return hh >= 18 || hh < 7
}
