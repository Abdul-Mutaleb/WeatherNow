/* =====================
   WeatherNow — app.js
   Vanilla JS (ES6+) | Open-Meteo REST API
   ===================== */

'use strict';

// ── WMO Weather Interpretation Codes ──
const WMO_DESCRIPTIONS = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Foggy', 48: 'Depositing rime fog',
  51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
  61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
  71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Slight showers', 81: 'Moderate showers', 82: 'Violent showers',
  85: 'Slight snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm + hail', 99: 'Thunderstorm + heavy hail',
};

const WMO_ICONS = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 53: '🌦️', 55: '🌧️',
  61: '🌦️', 63: '🌧️', 65: '🌧️',
  71: '🌨️', 73: '❄️', 75: '❄️', 77: '🌨️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  85: '🌨️', 86: '❄️',
  95: '⛈️', 96: '⛈️', 99: '⛈️',
};

const DAY_NAMES   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ── Helpers ──

const getIcon = (code) => WMO_ICONS[code] ?? '🌡️';
const getDesc = (code) => WMO_DESCRIPTIONS[code] ?? 'Unknown';

function formatDate(date) {
  const day  = DAY_NAMES[date.getDay()];
  const d    = date.getDate();
  const mon  = MONTH_NAMES[date.getMonth()];
  const yr   = date.getFullYear();
  const hh   = String(date.getHours()).padStart(2, '0');
  const mm   = String(date.getMinutes()).padStart(2, '0');
  return { dateStr: `${day}, ${d} ${mon} ${yr}`, timeStr: `${hh}:${mm}` };
}

function uvInfo(index) {
  const v = Math.round(index);
  if (v <= 2)  return { label: 'Low',       bg: 'rgba(82,214,138,0.15)',  color: '#52d68a' };
  if (v <= 5)  return { label: 'Moderate',  bg: 'rgba(245,185,66,0.15)',  color: '#f5b942' };
  if (v <= 7)  return { label: 'High',      bg: 'rgba(245,150,66,0.15)',  color: '#f59442' };
  return             { label: 'Very high',  bg: 'rgba(245,107,107,0.15)', color: '#f56b6b' };
}

// ── API Calls ──

async function geocodeCity(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const res  = await fetch(url);
  if (!res.ok) throw new Error('Geocoding request failed');
  const data = await res.json();
  if (!data.results?.length) throw new Error(`No results found for "${city}"`);
  return data.results[0];
}

async function fetchForecast(lat, lon) {
  const params = new URLSearchParams({
    latitude:  lat,
    longitude: lon,
    current:   [
      'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
      'weather_code', 'wind_speed_10m', 'surface_pressure',
      'uv_index', 'visibility', 'precipitation'
    ].join(','),
    daily: [
      'weather_code', 'temperature_2m_max', 'temperature_2m_min',
      'precipitation_probability_max', 'uv_index_max', 'wind_speed_10m_max'
    ].join(','),
    timezone:       'auto',
    forecast_days:  5,
  });

  const res  = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error('Weather request failed');
  return res.json();
}

// ── Render ──

function buildHeroCard(location, current) {
  const now = new Date();
  const { dateStr, timeStr } = formatDate(now);
  const uv = uvInfo(current.uv_index ?? 0);
  const vis = current.visibility != null
    ? `${(current.visibility / 1000).toFixed(1)} km`
    : '—';

  return `
    <div class="hero-card">
      <div class="hero-top">
        <div class="hero-location">
          <div class="city-name">${location.name}</div>
          <div class="country">${[location.admin1, location.country].filter(Boolean).join(' · ')}</div>
          <div class="condition-label">${getDesc(current.weather_code)}</div>
        </div>
        <div class="hero-icon">${getIcon(current.weather_code)}</div>
      </div>
      <div class="hero-bottom">
        <div>
          <div class="temp-big">${Math.round(current.temperature_2m)}<sup>°C</sup></div>
          <div class="feels-like">Feels like ${Math.round(current.apparent_temperature)}°C</div>
        </div>
        <div class="date-time">
          <div>${dateStr}</div>
          <div>${timeStr} local</div>
        </div>
      </div>
    </div>
  `;
}

function buildStatsGrid(current) {
  const uv = uvInfo(current.uv_index ?? 0);
  const vis = current.visibility != null
    ? `${(current.visibility / 1000).toFixed(1)}`
    : '—';

  const stats = [
    { icon: '💧', label: 'Humidity',    value: Math.round(current.relative_humidity_2m), unit: '%' },
    { icon: '🌬️', label: 'Wind',        value: Math.round(current.wind_speed_10m), unit: 'km/h' },
    { icon: '🔵', label: 'Pressure',    value: Math.round(current.surface_pressure), unit: 'hPa' },
    {
      icon: '☀️', label: 'UV Index',
      value: Math.round(current.uv_index ?? 0),
      unit: '',
      extra: `<span class="uv-pill" style="background:${uv.bg};color:${uv.color}">${uv.label}</span>`
    },
  ];

  const tiles = stats.map(s => `
    <div class="stat-tile">
      <span class="stat-icon">${s.icon}</span>
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.value}<span class="stat-unit">${s.unit}</span></div>
      ${s.extra ?? ''}
    </div>
  `).join('');

  return `<div class="stats-grid">${tiles}</div>`;
}

function buildForecast(daily) {
  const tiles = daily.time.map((dateStr, i) => {
    const dt    = new Date(dateStr + 'T12:00:00');
    const label = i === 0 ? 'Today' : DAY_NAMES[dt.getDay()];
    const rain  = daily.precipitation_probability_max[i] ?? 0;

    return `
      <div class="fc-tile${i === 0 ? ' today' : ''}">
        <div class="fc-day">${label}</div>
        <span class="fc-weather-icon">${getIcon(daily.weather_code[i])}</span>
        <div class="fc-high">${Math.round(daily.temperature_2m_max[i])}°</div>
        <div class="fc-low">${Math.round(daily.temperature_2m_min[i])}°</div>
        <div class="fc-rain-pct">${rain}%</div>
        <div class="fc-rain-bar">
          <div class="fc-rain-fill" style="width:${rain}%"></div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="forecast-section">
      <div class="section-label">5-day forecast</div>
      <div class="forecast-row">${tiles}</div>
    </div>
  `;
}

function renderWeather(location, data) {
  const html = [
    buildHeroCard(location, data.current),
    buildStatsGrid(data.current),
    buildForecast(data.daily),
  ].join('');

  document.getElementById('main-content').innerHTML = html;
}

function renderLoading() {
  document.getElementById('main-content').innerHTML = `
    <div class="loading-state" id="loading">
      <div class="loader"></div>
      <p>Fetching weather…</p>
    </div>
  `;
}

function renderError(message) {
  document.getElementById('main-content').innerHTML = `
    <div class="error-state">
      <div class="err-icon">🌧️</div>
      <p>${message}</p>
    </div>
  `;
}

// ── Main Load ──

async function loadWeather(city) {
  renderLoading();
  try {
    const location = await geocodeCity(city);
    const data     = await fetchForecast(location.latitude, location.longitude);
    renderWeather(location, data);
  } catch (err) {
    console.error(err);
    renderError(err.message ?? 'Something went wrong. Please try again.');
  }
}

// ── Event Handlers ──

function handleSearch() {
  const input = document.getElementById('city-input');
  const city  = input.value.trim();
  if (city) loadWeather(city);
}

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('city-input');

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  // Default city on load
  loadWeather('Chittagong');
});
