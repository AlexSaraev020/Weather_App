---
name: EasyWeather
subtitle: A weather screen built as a sky — a real photograph behind everything, every panel outlined in pencil
description: A live weather screen: a real sky photograph behind everything, nine palettes switched by the WMO weather code, animated sky layers, and panels drawn as runtime-measured pencil outlines. No API key, one request.
category: Web platform
stack:
  - React
  - TypeScript
  - Vite
  - Open-Meteo
  - OpenStreetMap
  - CSS custom properties
  - SVG filters
status: live
year: 2024 — present
role: Solo — interface, art direction, data layer, deployment
cover: docs/portfolio/weather-overcast.jpg
gallery:
  - docs/portfolio/weather-rain.jpg
  - docs/portfolio/weather-snow.jpg
  - docs/portfolio/weather-night.jpg
  - docs/portfolio/weather-fog.jpg
  - docs/portfolio/weather-search.jpg
  - docs/portfolio/weather-phone.jpg
live: https://weather-app-seven-sandy.vercel.app
tags:
  - weather
  - data-visualisation
  - css-animation
  - hand-drawn-ui
  - no-api-key
updated: 2026-11-26
---

## Overview

EasyWeather is one screen and one question: what is the sky doing here, now, and when does it change.

The whole page is a real sky photograph — one per weather condition — with the interface painted over
it. The temperature sits top-left at display size, the place and the search sit top-right, the seven
days run down the left as a rail, the next 24 hours run along the bottom as a band, and a mini map sits
under the search pointing at the place you typed. Everything else is the photograph itself, drifting.

The identity is drawn, not styled: panels have no filled boxes. Each one is outlined by a line the
application measures from its own box at runtime and wobbles with an SVG turbulence filter, so the
linework is graphite rather than a border.

## Problem

The first version was a React and TypeScript demo with a looping video sky behind a grid of equal
cards: six boxes of the same size, each holding a dense list of statistics. It showed a great deal of
data and answered no question. The cards covered the background they were supposed to be about, the
videos were 161 MB of the repository, and the numbers on screen (dew point, UV index, gusts, an air
quality card, a sunrise arc) were more than anyone reading a weather screen actually uses.

Three constraints had to be settled before any redesign:

- A personal project should not need a paid key to show the weather, and should not ship a key to the
  browser in the first place.
- The background had to be real weather photography, not a CSS approximation, and each photograph had
  to be one the project is allowed to store and serve.
- On a 1440×900 laptop the page must not scroll. On a phone it may scroll vertically, but never
  sideways.

## Solution

**The sky first.** Nine photographs in `public/sky/`, one per condition, 2400 px wide, downloaded from
Unsplash under the Unsplash License — the API route was closed at the time (Pexels has paused issuing
new keys, and an Unsplash API application needs a confirmed account), and the License permits storing
and using them without it. `public/sky/CREDITS.md` names the author of each. Over the photo sits a wash
of the palette's own card colour and a two-sided scrim that darkens only the column and the band where
text lives. The photo drifts on a slow scale-and-translate loop (`skyDrift`, 30–95 s per condition) —
movement without video. A 9% scale buffer keeps the drift from ever exposing an edge; the buffer was
proved by measuring the layer's bounding box at three points of the cycle.

**One attribute, nine palettes.** A WMO weather code plus the place's own clock pick one of nine keys
(`clear-day`, `clear-night`, `partly`, `overcast`, `rain`, `sleet`, `snow`, `fog`, `thunder`) and land
it on `[data-condition]` on the shell. That single attribute swaps every custom property at once: sky
ramp, pencil colour, veil, accent, photograph, drift distance and drift period. The sky layers — sun
with drawn rays, moon, 90 seeded stars, drifting clouds, rain, snow, fog veils, lightning — are all
rendered once and switched on by the palette.

**Linework measured, not drawn by hand.** `outlineD(w, h, rnd)` builds four quadratic sides whose end
points overshoot past each corner, like a pen that does not lift cleanly, and `useOutlines` reads every
panel's real `offsetWidth`/`offsetHeight` through a `ResizeObserver` and repaints the path on change.
Two passes at different widths and opacities read as graphite; the wobble comes from `feTurbulence` plus
`feDisplacementMap`. On hover a panel swaps to the heavier filter, and on load each line draws itself
with a dash offset. The contour is the panel; the fill is almost gone — `color-mix(in srgb, var(--card)
38%, transparent)`.

**Rain as drops, not sheets.** The animated rain is 18 seeded elements, 1.5 px wide and 12–30 px long,
falling on a negative delay so they are already spread out when the palette switches on. The earlier
version drew full-height streaks across the whole screen, which read as lines of code rather than rain.

**The data layer, cut in half.** `getWeatherBundle` makes one Open-Meteo request for 16 variables: the
current hour, the next 24 hours and seven days. Air quality is gone with its card; so are UV, gusts,
dew point, elevation, coordinates, sunrise and sunset. The geocoder is keyless too, and it is the same
call the search box and its suggestions use. Display strings come from one module of pure functions
(`deg`, `compass`, `hourLabel`, `weekday`, `monthDay`, `peakRisk`, `fallName`), so the legend cannot
disagree with the numbers it describes. `fallName` exists because Open-Meteo's precipitation probability
counts snow as precipitation: on a snow day the strip says *snow risk peaks at 15:00, 100%*.

## Key features

- Nine real sky photographs, each credited, drifting slowly on a per-condition loop.
- Runtime-measured pencil outlines on every panel, wobbling through an SVG turbulence filter.
- Search with live suggestions from a keyless geocoder, keyboard-navigable, with the chosen place shown
  as city, region, country and population.
- A mini OpenStreetMap map under the search, exactly as wide as the search bar, pinned to the
  coordinates the geocoder returned.
- A 24-hour band of fixed-width cells that scrolls inside its own panel, with the scrollbar coloured
  from the active palette.
- A seven-day rail: what sky, how far the day swings, and the two ends of that swing on a shared
  cold-to-hot scale.
- Weather-code colour ramp: the same temperature is the same hue everywhere on the page, with an extra
  contrast pass on the pale snow and fog palettes.
- `prefers-reduced-motion` respected: the photograph stops drifting, rain and lightning are hidden, the
  number appears already counted, and the outlines are drawn without their animation.

## Architecture

`WeatherApp/` is Vite 5 + React 18 + TypeScript with one hand-written stylesheet,
`src/styles/pencil.css`, that carries the whole look through custom properties. Tailwind is still wired
through `src/index.css`, where it contributes only its base reset.

- `src/components/actions/` — the boundary with the outside world. `FetchData.ts` calls
  `geocoding-api.open-meteo.com` and `api.open-meteo.com` and maps the answers into `Place`, `Current`,
  `Hour`, `Day` and `WeatherBundle`. `wmo.ts` maps WMO codes to the nine palette keys. `theme.ts` holds
  the temperature colour ramp. `display.ts` holds the pure formatting helpers.
- `src/components/pencil/` — the identity: `Sky.tsx` renders every sky layer once with seeded positions,
  `sketch.ts` measures panels and paints their outlines, `icons.tsx` draws the nine weather glyphs,
  `countUp.ts` counts the hero number.
- `src/components/mainPage/` — the sheet: `MainPage.tsx` owns the grid (`hero / find / rail / open /
  hours`), the search state and the loading skeleton; `Overlays.tsx` is the place, the map and the hero
  number; `Forecast.tsx` is the week rail and the hours band.
- `scripts/open-meteo.check.ts` — an assert-based self-check run straight through Node: it asks the live
  API for the exact variable list the app requests, asserts all 16 fields are present, that the response
  really holds 24 hours after the place's own hour, and that every formatting helper rounds the way the
  page claims. Run: `node --experimental-strip-types scripts/open-meteo.check.ts`.
- Hosting: Vercel builds `WeatherApp/` and serves the static output; the repository's GitHub integration
  redeploys production on every push to `main`.

## Challenges

- **The 900 px budget.** The old layout survived on six magic minimum heights. The new shell is
  `auto / 1fr / auto`, so the height left after the hero and the hours band lands in the deliberately
  empty cell beside the rail — the one place the photograph is allowed to stay just a photograph. The
  budget is now checked by measurement at 1440×900, 1366×768, 1920×1080 and 390×844 rather than by
  numbers written into the stylesheet.
- **Legibility with no card behind the text.** The pale snow and fog palettes washed the cold-to-hot
  temperature hues out, so those two conditions get a `saturate(1.8) brightness(.68)` pass on the
  numbers, chosen from screenshots of Anchorage (fog) and Vienna (snow) rather than from theory.
- **Finding one real city per condition.** Screenshotting nine states meant finding live weather in
  nine places: 114 cities were queried to cover eight of the nine, and a further 69 cold cities to hunt
  the sleet codes 56/57/66/67. None had sleet on the day, so that one palette is verified by forcing
  `data-condition` instead.
- **A grid track that overflowed its own column.** After the map was added, the search bar measured
  348 px inside a 343 px column: a single-line flex container sizes its grid track to the sum of its
  items' minimum contributions. Naming the track `minmax(0,1fr)` fixed it, and the search bar and the
  map now measure identical widths at every breakpoint.
- **The API-key routes that were not open.** Unsplash's API needs a confirmed account before an
  application can be created and its terms require hotlinking plus visible attribution; Pexels has
  stopped issuing new keys; Openverse answers are largely `by-nc`/`by-nd`. Storing the photographs under
  the Unsplash License and crediting their authors was the compliant path, and no key is used at runtime.

## Results

- One request instead of two, and 16 variables instead of 38: the payload is smaller and no secret is
  sent to the browser.
- The 161 MB of looping video backgrounds is gone from the repository, not just from the page:
  `src/images/` (the videos and the old icon set, nothing importing either) is deleted, and the sky is
  nine still photographs, 3.3 MB in `public/sky/` in total. `axios` is out of the dependencies. The
  production bundle is byte-for-byte the same build as before the cleanup, because none of it was ever
  loaded.
- Verified on the current build: TypeScript compiles clean, the production build completes, the data
  self-check passes, the browser logs no console errors and no failed requests, 1440×900 and 1920×1080
  render with no page scroll, and 390×844 scrolls only inside the hours band.
- The repository now carries `PORTFOLIO.md`, so the project publishes itself into the CV feed on the
  next synchronisation.

## Future

Deliberately not planned: a 14 or 30 day forecast (the API answers seven days and the screen reads as a
day), sunrise and sunset (cut with the card that held them), and a switch back to video for the sky.

Still open, and outside the repository: the old `VITE_WEATHER_APP_API_KEY` is still set in the Vercel
project's environment settings even though nothing reads it any more, so it has to be deleted there.
