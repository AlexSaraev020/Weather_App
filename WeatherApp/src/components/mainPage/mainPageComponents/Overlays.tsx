import React from 'react';
import { Place, WeatherBundle } from '../../types/types';
import { compass, deg, hourLabel, monthDay, weekday } from '../../actions/display';
import { useCountUp } from '../../pencil/countUp';
import { Glyph } from '../../pencil/icons';

/* Place and search share the top right corner, the way the reference does it:
   the name first, then who and where it is. No card around it. */
export const Where: React.FC<{ bundle: WeatherBundle }> = ({ bundle }) => {
    const { place } = bundle
    const region = place.region && place.region !== place.name ? `${place.region}, ` : ''
    return (
        <div className="where">
            <p className="city od-truncate"><Glyph name="pin" size={20} /><span>{place.name}</span></p>
            <svg className="underline" viewBox="0 0 220 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d="M3 8C42 4 82 10 122 6S188 9 217 5" />
            </svg>
            <p className="kicker od-truncate">
                {region}{place.country}
                {place.population ? `, ${place.population.toLocaleString('en-GB')} people` : ''}
            </p>
        </div>
    )
}

/* OpenStreetMap's own embed: no key, no tile code of ours, and the pin lands on
   the exact coordinates the geocoder gave. ±0.18° across keeps a city in frame. */
export const MiniMap: React.FC<{ place: Place }> = ({ place }) => {
    const bbox = [place.longitude - .18, place.latitude - .1, place.longitude + .18, place.latitude + .1].join(',')
    return (
        <iframe className="map" title={`Map of ${place.name}, ${place.country}`} loading="lazy" referrerPolicy="no-referrer"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${place.latitude},${place.longitude}`} />
    )
}

/* The hero is the number and nothing else. The rest of "right now" is one line of
   text and a row of short facts split by hairlines. */
export const Hero: React.FC<{ bundle: WeatherBundle; label: string; icon: React.ReactNode }> =
  ({ bundle, label, icon }) => {
    const c = bundle.current
    const temp = useCountUp(c.temp, 1)
    const drop = Math.round(c.feelsLike - c.temp)
    const date = c.time.slice(0, 10)
    return (
        <section className="hero" aria-label="Right now">
            <p className="when">{weekday(date)} {monthDay(date)}, {hourLabel(c.time)} local</p>

            <div className="temp-wrap card">
                <span className="temp">{temp}</span>
                <span className="deg">°</span>
            </div>

            <p className="condline">{icon}<span>{label}</span></p>
            <p className="feels">feels like <b>{deg(c.feelsLike)}</b>{drop < 0 ? `, the wind takes ${Math.abs(drop)}° off it` : ''}</p>

            <ul className="stats">
                <li><span>humidity</span><b>{c.humidity}%</b></li>
                <li><span>cloud</span><b>{c.cloudCover}%</b></li>
                <li><span>pressure</span><b>{Math.round(c.pressure)} hPa</b></li>
                <li><span>visibility</span><b>{(c.visibility / 1000).toFixed(1)} km</b></li>
                <li><span>wind</span><b>{Math.round(c.windSpeed)} km/h {compass(c.windDir)}</b></li>
            </ul>
        </section>
    )
}
