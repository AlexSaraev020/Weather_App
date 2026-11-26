import React from 'react';
import { WeatherBundle } from '../../types/types';
import { conditionKey, LABEL } from '../../actions/wmo';
import { tempColor } from '../../actions/theme';
import { WET, deg, fallName, hourLabel, isNight, monthDay, peakRisk, weekday } from '../../actions/display';
import { Glyph } from '../../pencil/icons';

/* The week is a rail down the left, one row per day: which day, what sky, how far
   it swings between the coldest and the warmest hour, and the two ends of that
   swing. The rain millimetres, the UV and the gusts used to sit under each row and
   were the densest thing on the page; they are gone. */
export const WeekRail: React.FC<{ bundle: WeatherBundle }> = ({ bundle }) => {
    const { days } = bundle
    const lo = Math.min(...days.map(d => d.tMin))
    const hi = Math.max(...days.map(d => d.tMax))
    const span = hi - lo || 1
    return (
        <section className="rail card" aria-labelledby="h-week">
            <h2 id="h-week">The week ahead</h2>
            <div className="daily">
                {days.map((d, i) => {
                    const key = conditionKey(d.code)
                    const left = (d.tMin - lo) / span * 100
                    const width = Math.max((d.tMax - d.tMin) / span * 100, 5)
                    return (
                        <div key={d.date} className="drow">
                            <span className="d-day">{weekday(d.date)}<small>{monthDay(d.date)}</small></span>
                            <Glyph name={key} size={22} />
                            <span className="d-lab">{LABEL[key]}</span>
                            <span className="d-lo od-nowrap" style={{ color: tempColor(d.tMin) } as React.CSSProperties}>{deg(d.tMin)}</span>
                            <span className="d-bar">
                                <i style={{
                                    left: `${left.toFixed(1)}%`, width: `${width.toFixed(1)}%`,
                                    '--cold': tempColor(d.tMin), '--hot': tempColor(d.tMax), '--i': i,
                                } as React.CSSProperties} />
                            </span>
                            <span className="d-hi od-nowrap" style={{ color: tempColor(d.tMax) } as React.CSSProperties}>{deg(d.tMax)}</span>
                            <span className="sr">{LABEL[key]}, {Math.round(d.tMin)} to {Math.round(d.tMax)} degrees</span>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

/* One band along the bottom of the sheet: the next 24 hours, each hour labelled with
   its own sky so the strip reads left to right as the day turning. */
export const HoursBand: React.FC<{ bundle: WeatherBundle }> = ({ bundle }) => {
    const { hours } = bundle
    const risk = peakRisk(hours)
    return (
        <section className="hours card" aria-labelledby="h-hours">
            <h2 id="h-hours">The next 24 hours</h2>
            <div className="hourly" tabIndex={0} role="group" aria-label="Next 24 hours, scroll sideways">
                {hours.map(h => {
                    const night = isNight(h.time)
                    const key = conditionKey(h.code, night)
                    return (
                        <div key={h.time} className="hcell">
                            <span className="h-t od-nowrap">{hourLabel(h.time)}</span>
                            <Glyph name={key} size={22} />
                            <span className="h-temp od-nowrap" style={{ color: tempColor(h.temp) } as React.CSSProperties}>{deg(h.temp)}</span>
                            <span className="h-pop od-nowrap">{h.precipProb}%</span>
                            <span className="sr">{LABEL[key]}{night ? ' at night' : ''}, wind {Math.round(h.windSpeed)} km/h, {h.precipProb}% chance of rain</span>
                        </div>
                    )
                })}
            </div>
            <p className="hlegend">
                <span>{risk.precipProb >= WET ? `${fallName(risk.code)} risk peaks at ${hourLabel(risk.time)}, ${risk.precipProb}%` : `every hour stays under ${WET}%`}</span>
                <span>the strip scrolls sideways through all 24 hours</span>
            </p>
        </section>
    )
}
