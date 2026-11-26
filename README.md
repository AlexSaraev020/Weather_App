# EasyWeather

A weather screen built as a sky: a real photograph behind everything, nine colour palettes switched by
the WMO weather code, animated sky layers, and panels outlined in pencil linework measured at runtime.

Live: <https://weather-app-seven-sandy.vercel.app>

![The sheet over an overcast Bucharest sky](docs/portfolio/weather-overcast.jpg)

## What is on the screen

- **Top left** — the temperature at display size, the condition, what it feels like, and the five facts
  worth reading (humidity, cloud cover, pressure, visibility, wind).
- **Top right** — the place (city, region, country, population), the search box with live suggestions,
  and a mini map pointing at the place you searched.
- **Left rail** — seven days: the sky, how far each day swings, and both ends of that swing on one
  cold-to-hot scale.
- **Bottom band** — the next 24 hours as fixed-width cells that scroll sideways inside the panel.
- **Everything else** — the photograph, drifting.

## Data

Open-Meteo, no key and no account: `geocoding-api.open-meteo.com` for search and suggestions,
`api.open-meteo.com` for one request that returns the current conditions, the next 24 hours and seven
days (16 variables). `scripts/open-meteo.check.ts` asserts against the live API that every field the
app reads is still there.

## Run it

```bash
cd WeatherApp
npm install
npm run dev -- --port 3210 --host
npm run build
node --experimental-strip-types scripts/open-meteo.check.ts
```

## Layout of the code

| | |
|---|---|
| `src/styles/pencil.css` | the whole look: nine `[data-condition]` palettes, the sky layers, the panels |
| `src/components/actions/` | Open-Meteo calls, the WMO code → palette map, the colour ramp, the display strings |
| `src/components/pencil/` | the drawn linework: measured panel outlines, the SVG wobble, the sky layers, the glyphs |
| `src/components/mainPage/` | the sheet: grid areas, search state, week rail, hours band, hero, map |
| `public/sky/` | the nine photographs, with `CREDITS.md` naming each author |

## Photographs

The nine sky photographs in `public/sky/` are Unsplash images used under the Unsplash License; authors
are listed in [`public/sky/CREDITS.md`](WeatherApp/public/sky/CREDITS.md). No image API key is used at
runtime. The map tiles come from OpenStreetMap's own embed, whose attribution the map carries itself.
