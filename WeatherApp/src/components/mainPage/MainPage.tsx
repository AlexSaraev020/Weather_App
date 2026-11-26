import { useEffect, useRef, useState } from 'react'
import { SearchInput } from '../searchInput/SearchInput'
import { Place, WeatherBundle } from '../types/types'
import { findPlaces, getWeatherBundle } from '../actions/FetchData'
import { conditionKey, LABEL } from '../actions/wmo'
import { isNight } from '../actions/display'
import { Hero, MiniMap, Where } from './mainPageComponents/Overlays'
import { HoursBand, WeekRail } from './mainPageComponents/Forecast'
import { Glyph } from '../pencil/icons'
import { Sky } from '../pencil/Sky'
import { useOutlines } from '../pencil/sketch'

/* The graphite wobble: every drawn line in the app points at one of these two
   filters, and a hovered panel swaps to the heavier one. */
const PenFilters = () => (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <filter id="pw" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="pw2" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="19" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
    </svg>
)

const block = (n: number) => <div className="sk" style={{ height: n }} />

/* Same grid areas and the same inner structure as the loaded sheet, with heights
   measured off the real thing at phone width (hero 18/76/43/28/79, a day row 38,
   an hour cell 104), so filling in does not move the page. */
const Skeleton = () => (<>
    <div className="hero" aria-hidden="true">{block(18)}{block(76)}{block(43)}{block(28)}{block(79)}</div>
    <div className="find" aria-hidden="true">{block(70)}{block(52)}</div>
    <div className="sk map" aria-hidden="true" />
    <div className="rail" style={{ padding: 'var(--sp-3) var(--sp-4)' }} aria-hidden="true">{block(25)}<div className="daily">{Array.from({ length: 7 }, (_, i) => <div key={i} className="sk" style={{ height: 38 }} />)}</div></div>
    <div className="hours" style={{ padding: 'var(--sp-3) var(--sp-4)' }} aria-hidden="true">{block(25)}<div className="hourly">{Array.from({ length: 24 }, (_, i) => <div key={i} className="sk" />)}</div><div className="sk sk-legend" /></div>
</>)

export const MainPage = () => {

    const [city, setCity] = useState<string>('')
    const [bundle, setBundle] = useState<WeatherBundle | undefined>(undefined)
    const [suggests, setSuggests] = useState<Place[]>([])
    const [active, setActive] = useState<number>(-1)
    const [error, setError] = useState<string | undefined>(undefined)
    const [busy, setBusy] = useState<boolean>(false)
    const app = useRef<HTMLDivElement>(null)
    // picking a suggestion rewrites the field, and that must not open the
    // dropdown again with the name just chosen
    const picked = useRef<string>('')

    const close = () => { setSuggests([]); setActive(-1) }

    const run = async (name: string, pick?: Place) => {
        setBusy(true)
        setError(undefined)
        close()
        try {
            if (pick) {
                picked.current = pick.name
                setCity(pick.name)
                setBundle(await getWeatherBundle(pick))
                return
            }
            const places = await findPlaces(name)
            if (!places.length) {
                setError(`No place matches “${name}”. Check the spelling or try a shorter name.`)
                return
            }
            // the geocoder's first hit is the place
            setBundle(await getWeatherBundle(places[0]))
        } catch (e) {
            setError((e as Error).message)
        } finally {
            setBusy(false)
        }
    }

    useEffect(() => { run('bucharest') }, [])

    /* "buch" → Bucharest, Bucharest Clinceni, Băneasa Airport… straight from
       the same keyless geocoder the search already uses. */
    useEffect(() => {
        const q = city.trim()
        if (q.length < 2 || q === picked.current) { setSuggests([]); setActive(-1); return }
        const t = setTimeout(async () => {
            try { setSuggests((await findPlaces(q)).slice(0, 6)) } catch { setSuggests([]) }
        }, 180)
        return () => clearTimeout(t)
    }, [city])

    useOutlines(app, [bundle, busy])

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        run(city.trim())
    }

    const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!suggests.length) return
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (a + 1) % suggests.length) }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (a - 1 + suggests.length) % suggests.length) }
        else if (e.key === 'Escape') close()
        else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); run(suggests[active].name, suggests[active]) }
    }

    const night = bundle ? isNight(bundle.current.time) : false
    const key = bundle ? conditionKey(bundle.current.code, night) : 'overcast'

    return (
        <div className="app" ref={app} data-condition={key}>
            <Sky />
            <PenFilters />

            {busy && <Skeleton />}

            {bundle && !busy && (<>
                <Hero bundle={bundle} label={LABEL[key]} icon={<Glyph name={key} size={24} />} />

                <header className="find">
                    <Where bundle={bundle} />
                    {/* the dropdown hangs off the pill, so it and the pill share one
                        positioned wrapper instead of the whole find block */}
                    <div className="searchbox">
                        <SearchInput city={city} setCity={setCity} handleSubmit={handleSubmit}
                            onKeyDown={handleKey} open={suggests.length > 0} />
                        {suggests.length > 0 && (
                            <ul className="suggests" role="listbox" id="suggests" aria-label="Places matching your typing">
                                {suggests.map((p, i) => (
                                    <li key={p.id} id={`sug-${p.id}`} role="option" aria-selected={i === active}
                                        className={i === active ? 'on' : ''}
                                        onMouseEnter={() => setActive(i)}
                                        onClick={() => run(p.name, p)}>
                                        <span className="s-name">{p.name}</span>
                                        <span className="s-sub">{[p.region, p.country].filter(Boolean).join(', ')}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {error && <p className="err" id="qerr" role="alert">{error}</p>}
                </header>

                <MiniMap place={bundle.place} />

                <WeekRail bundle={bundle} />

                <HoursBand bundle={bundle} />
            </>)}

            {!bundle && !busy && (
                <section className="empty">
                    <h2>No place matches that</h2>
                    <p>{error ?? 'Search for a city above.'}</p>
                </section>
            )}
        </div>
    )
}
