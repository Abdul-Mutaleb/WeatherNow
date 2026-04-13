# WeatherNow 🌤️

A responsive weather dashboard built with **Vanilla JavaScript (ES6+)** consuming the free [Open-Meteo](https://open-meteo.com/) REST API.

## Features

- **Real-time weather** — temperature, feels like, condition, weather icon
- **Live stats** — humidity, wind speed, pressure, UV index
- **5-day forecast** — daily high/low, weather icons, precipitation probability bars
- **City search** — search any city worldwide (press Enter or click the search button)
- **Responsive design** — works on mobile, tablet, and desktop
- **No API key required** — uses the free Open-Meteo API

## Tech Stack

| Layer      | Technology               |
|------------|--------------------------|
| Logic      | Vanilla JavaScript ES6+  |
| Markup     | HTML5 (semantic)         |
| Styling    | CSS3 (custom properties, grid, flexbox, animations) |
| Data       | Open-Meteo REST API      |
| Fonts      | Google Fonts — DM Sans + DM Mono |

## File Structure

```
WeatherNow/
├── index.html   ← App shell & markup
├── style.css    ← All styles (dark theme, animations, responsive)
├── app.js       ← API calls, data processing, DOM rendering
└── README.md
```

## How to Run

Just open `index.html` in any modern browser — no build step, no dependencies, no server needed.

```bash
# Option 1: open directly
open index.html

# Option 2: use a local server (optional, for best experience)
npx serve .
# or
python3 -m http.server 3000
```

## APIs Used

| API | Purpose | Docs |
|-----|---------|------|
| `geocoding-api.open-meteo.com` | City name → lat/lon | [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) |
| `api.open-meteo.com/v1/forecast` | Weather + 5-day forecast | [Open-Meteo Forecast](https://open-meteo.com/en/docs) |

Both APIs are **free, no authentication required**.

## Weather Data Points

**Current:** `temperature_2m`, `apparent_temperature`, `relative_humidity_2m`, `weather_code`, `wind_speed_10m`, `surface_pressure`, `uv_index`, `visibility`

**Daily (5 days):** `weather_code`, `temperature_2m_max/min`, `precipitation_probability_max`, `uv_index_max`, `wind_speed_10m_max`
