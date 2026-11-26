import { Current, Day, Hour, Place, WeatherBundle } from '../types/types'

/* Open-Meteo: no key, no signup, no quota to police, and it answers with the
   numbers instead of a picture of a cloud. Two endpoints now — geocoding turns a
   typed name into coordinates, forecast answers current conditions, the next 24
   hours and seven days. The air-quality call is gone with the air-quality card. */

const GEO = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST = 'https://api.open-meteo.com/v1/forecast'

const CURRENT_VARS = [
  'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
  'weather_code', 'cloud_cover', 'visibility', 'pressure_msl',
  'wind_speed_10m', 'wind_direction_10m',
].join(',')

const HOURLY_VARS = ['temperature_2m', 'precipitation_probability', 'weather_code', 'wind_speed_10m'].join(',')

const DAILY_VARS = ['weather_code', 'temperature_2m_max', 'temperature_2m_min'].join(',')

async function json(url: string): Promise<any> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`The weather service answered ${res.status}`)
  const data = await res.json()
  if (data.error) throw new Error(data.reason ?? 'The weather service refused the request')
  return data
}

export async function findPlaces(query: string): Promise<Place[]> {
  const data = await json(`${GEO}?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`)
  return (data.results ?? []).map((r: any): Place => ({
    id: r.id,
    name: r.name,
    country: r.country ?? '',
    region: r.admin1 ?? undefined,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone ?? 'auto',
    population: r.population ?? 0,
  }))
}

function currentOf(f: any): Current {
  const c = f.current
  return {
    time: c.time,
    code: c.weather_code,
    temp: c.temperature_2m,
    feelsLike: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    pressure: c.pressure_msl,
    visibility: c.visibility,
    cloudCover: c.cloud_cover,
    windSpeed: c.wind_speed_10m,
    windDir: c.wind_direction_10m,
  }
}

/* The 24 hours start at the place's own current hour, not at the hour the
   browser happens to be in. */
function hoursOf(f: any): Hour[] {
  const h = f.hourly
  const now = f.current.time.slice(0, 13)
  return h.time
    .map((t: string, i: number) => ({
      time: t,
      code: h.weather_code[i],
      temp: h.temperature_2m[i],
      precipProb: h.precipitation_probability[i],
      windSpeed: h.wind_speed_10m[i],
    }))
    .filter((x: Hour) => x.time.slice(0, 13) >= now)
    .slice(0, 24)
}

function daysOf(f: any): Day[] {
  const d = f.daily
  return d.time.map((date: string, i: number) => ({
    date,
    code: d.weather_code[i],
    tMax: d.temperature_2m_max[i],
    tMin: d.temperature_2m_min[i],
  }))
}

export async function getWeatherBundle(place: Place): Promise<WeatherBundle> {
  const f = await json(`${FORECAST}?latitude=${place.latitude}&longitude=${place.longitude}&timezone=auto&temperature_unit=celsius&windspeed_unit=kmh&current=${CURRENT_VARS}&hourly=${HOURLY_VARS}&daily=${DAILY_VARS}&forecast_days=7&forecast_hours=24`)
  return { place, current: currentOf(f), hours: hoursOf(f), days: daysOf(f) }
}
