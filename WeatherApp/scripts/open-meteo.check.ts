/* Self-check for the data layer. Two things can break silently: Open-Meteo
   renaming a variable (the mapping would then read undefined and the UI would
   print NaN), and a display helper formatting a number the wrong way.

   Run: node --experimental-strip-types scripts/open-meteo.check.ts */

import assert from 'node:assert/strict'
import { WET, compass, deg, fallName, hourLabel, isNight, monthDay, peakRisk, weekday } from '../src/components/actions/display.ts'
import { tempColor } from '../src/components/actions/theme.ts'
import { conditionKey } from '../src/components/actions/wmo.ts'

// these three lists must mirror CURRENT_VARS / HOURLY_VARS / DAILY_VARS in FetchData.ts
const CURRENT_VARS = ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'weather_code', 'cloud_cover', 'visibility', 'pressure_msl', 'wind_speed_10m', 'wind_direction_10m']
const HOURLY_VARS = ['temperature_2m', 'precipitation_probability', 'weather_code', 'wind_speed_10m']
const DAILY_VARS = ['weather_code', 'temperature_2m_max', 'temperature_2m_min']

const forecast = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=44.4323&longitude=26.1063&timezone=auto&temperature_unit=celsius&windspeed_unit=kmh&current=${CURRENT_VARS.join(',')}&hourly=${HOURLY_VARS.join(',')}&daily=${DAILY_VARS.join(',')}&forecast_days=7&forecast_hours=24`).then(r => r.json())

for (const v of CURRENT_VARS) assert.ok(v in forecast.current, `current.${v} missing`)
for (const v of HOURLY_VARS) assert.ok(v in forecast.hourly, `hourly.${v} missing`)
for (const v of DAILY_VARS) assert.ok(v in forecast.daily, `daily.${v} missing`)

assert.equal(forecast.daily.time.length, 7, 'expected seven days')

// hoursOf() cuts the hourly array at the place's own current hour and keeps 24.
// If Open-Meteo stopped at midnight, the band would silently shrink.
const now = forecast.current.time.slice(0, 13)
const kept = forecast.hourly.time.filter((t: string) => t.slice(0, 13) >= now).slice(0, 24)
assert.equal(kept.length, 24, `the 24-hour band only has ${kept.length} hours after ${now}`)
assert.equal(kept[0], forecast.current.time.slice(0, 13) + ':00', 'the band must start at the place’s current hour')

// display helpers
assert.equal(compass(0), 'N')
assert.equal(compass(260), 'W')   // Bucharest's 260° is a west wind
assert.equal(compass(359), 'N')   // the wrap past 315 must land back on N
assert.equal(compass(22), 'N')   // 22.5° is the N/NE boundary
assert.equal(compass(30), 'NE')
assert.equal(deg(-2.4), '−2°', 'a negative temperature needs the real minus sign')
assert.equal(deg(2.4), '2°')
assert.equal(deg(-0.4), '0°', 'a temperature that rounds to zero is not minus zero')
assert.equal(deg(-0.1), '0°')
assert.equal(hourLabel('2026-11-26T16:00'), '16:00')
assert.equal(weekday('2026-11-25'), 'Wed')
assert.equal(monthDay('2026-11-26'), 'Nov 26')   // 'en' sorts month-first in both node and Chrome
assert.equal(isNight('2026-11-26T18:00'), true)
assert.equal(isNight('2026-11-26T06:59'), true)
assert.equal(isNight('2026-11-26T07:00'), false)

const h = (time: string, precipProb: number, code = 61) => ({ time, precipProb, code, temp: 5, windSpeed: 10 })
const hours = [h('2026-11-26T10:00', 12), h('2026-11-26T15:00', 70), h('2026-11-26T20:00', 30)]
assert.equal(peakRisk(hours).time, '2026-11-26T15:00')
// Vienna today: the sky is snow and the probability is 100%, so the hours legend
// must not call it rain
assert.equal(fallName(61), 'rain')
assert.equal(fallName(73), 'snow')
assert.equal(fallName(67), 'snow')
assert.equal(peakRisk([h('2026-11-26T15:00', 100, 73)]).precipProb, 100)
assert.ok(peakRisk(hours).precipProb >= WET, '70% is over the bar the legend names')
assert.ok(peakRisk([h('2026-11-26T15:00', 39)]).precipProb < WET, '39% is under it')

// the cold→hot ramp: clamped at both ends, interpolated between the stops
assert.equal(tempColor(-20), '#6fa8e6')
assert.equal(tempColor(50), '#e2543a')
assert.equal(tempColor(2), '#bfe0d8')   // exactly on a stop
assert.equal(tempColor(6), '#dfe0b1')   // halfway between two stops
assert.ok(tempColor(-3) < tempColor(20), 'the ramp must run cold to hot')

// WMO code → the palette key the CSS expects
assert.equal(conditionKey(0), 'clear-day')
assert.equal(conditionKey(0, true), 'clear-night')   // a clear sky after dark is a different sky
assert.equal(conditionKey(3), 'overcast')
assert.equal(conditionKey(66), 'sleet')
assert.equal(conditionKey(95), 'thunder')
assert.equal(conditionKey(9999), 'overcast')   // an unknown code still gets a colour

console.log(`open-meteo check: ${CURRENT_VARS.length + HOURLY_VARS.length + DAILY_VARS.length} variables present, 7 days, 24 hours held. All assertions passed.`)
