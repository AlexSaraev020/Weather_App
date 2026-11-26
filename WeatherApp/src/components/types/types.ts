/* What the wire actually carries after the redesign cut the readouts down to
   what a glance at the sky answers: the place, right now, the next 24 hours and
   the week ahead. Dew point, UV, gusts, station pressure, sunrise/sunset and the
   whole air-quality block are gone, so the forecast request asks for less and
   answers faster. */

export type Place = {
  id: number
  name: string
  country: string
  region?: string
  latitude: number
  longitude: number
  timezone: string
  population: number
}

export type Current = {
  time: string
  code: number
  temp: number
  feelsLike: number
  humidity: number
  pressure: number
  visibility: number
  cloudCover: number
  windSpeed: number
  windDir: number
}

export type Hour = {
  time: string
  code: number
  temp: number
  precipProb: number
  windSpeed: number
}

export type Day = {
  date: string
  code: number
  tMax: number
  tMin: number
}

export type WeatherBundle = {
  place: Place
  current: Current
  hours: Hour[]
  days: Day[]
}
