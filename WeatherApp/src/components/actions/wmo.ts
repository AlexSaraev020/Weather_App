/* Open-Meteo reports the sky as a WMO weather code instead of a word. The codes
   are the same everywhere, so they are folded onto the nine colour families
   once, here — and a clear sky splits into day and night, because the night one
   is a different sky. */

export type CondKey =
  | 'clear-day' | 'clear-night' | 'partly' | 'overcast'
  | 'rain' | 'sleet' | 'snow' | 'fog' | 'thunder'

const CODES: Record<number, CondKey> = {
  0: 'clear-day', 1: 'partly', 2: 'partly', 3: 'overcast',
  45: 'fog', 48: 'fog',
  51: 'rain', 53: 'rain', 55: 'rain',
  56: 'sleet', 57: 'sleet',
  61: 'rain', 63: 'rain', 65: 'rain',
  66: 'sleet', 67: 'sleet',
  71: 'snow', 73: 'snow', 75: 'snow', 77: 'snow',
  80: 'rain', 81: 'rain', 82: 'rain',
  85: 'snow', 86: 'snow',
  95: 'thunder', 96: 'thunder', 99: 'thunder',
}

export const LABEL: Record<CondKey, string> = {
  'clear-day': 'Clear', 'clear-night': 'Clear night', partly: 'Partly cloudy', overcast: 'Overcast',
  rain: 'Rain', sleet: 'Sleet', snow: 'Snow', fog: 'Fog', thunder: 'Thunderstorm',
}

export const conditionKey = (code: number, night = false): CondKey => {
  const k = CODES[code] ?? 'overcast'
  return k === 'clear-day' && night ? 'clear-night' : k
}
