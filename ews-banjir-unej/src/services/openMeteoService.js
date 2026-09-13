const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast'
const REQUEST_TIMEOUT_MS = 10_000

const WEATHER_CODES = {
  0: 'Cerah', 1: 'Cerah berawan', 2: 'Berawan sebagian', 3: 'Berawan',
  45: 'Berkabut', 48: 'Kabut beku', 51: 'Gerimis ringan', 53: 'Gerimis',
  55: 'Gerimis lebat', 61: 'Hujan ringan', 63: 'Hujan sedang', 65: 'Hujan lebat',
  80: 'Hujan lokal', 81: 'Hujan sedang', 82: 'Hujan sangat lebat',
  95: 'Hujan petir', 96: 'Hujan petir', 99: 'Hujan petir lebat',
}

function buildUrl() {
  const params = new URLSearchParams({
    latitude: '-8.1710687338',
    longitude: '113.7163860161',
    timezone: 'Asia/Jakarta',
    past_days: '3',
    forecast_days: '7',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,is_day',
    hourly: 'temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
  })
  return `${OPEN_METEO_URL}?${params}`
}

export async function getOpenMeteoWeather(signal) {
  const controller = new AbortController()
  const abortFromCaller = () => controller.abort()
  signal?.addEventListener('abort', abortFromCaller, { once: true })
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(buildUrl(), { signal: controller.signal })
    if (!response.ok) throw new Error(`Open-Meteo request gagal: ${response.status}`)
    return await response.json()
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

function localDate(value) {
  return new Date(`${value}+07:00`)
}

function numberOrNull(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function weatherDescription(code) {
  return WEATHER_CODES[code] || 'Kondisi tidak diketahui'
}

function parseHourly(data) {
  const hourly = data?.hourly
  if (!hourly || !Array.isArray(hourly.time)) throw new Error('Data per jam Open-Meteo tidak valid')

  return hourly.time.map((time, index) => ({
    time: localDate(time),
    dateKey: time.slice(0, 10),
    temperature: numberOrNull(hourly.temperature_2m?.[index]),
    humidity: numberOrNull(hourly.relative_humidity_2m?.[index]),
    precipitation: numberOrNull(hourly.precipitation?.[index]),
    precipitationProbability: numberOrNull(hourly.precipitation_probability?.[index]),
    windSpeed: numberOrNull(hourly.wind_speed_10m?.[index]),
    windDirection: numberOrNull(hourly.wind_direction_10m?.[index]),
    weatherCode: numberOrNull(hourly.weather_code?.[index]),
    description: weatherDescription(hourly.weather_code?.[index]),
  })).filter((item) => !Number.isNaN(item.time.getTime()))
}

function parseDaily(data) {
  const daily = data?.daily
  if (!daily || !Array.isArray(daily.time)) throw new Error('Data harian Open-Meteo tidak valid')

  return daily.time.map((time, index) => ({
    dateKey: time,
    date: localDate(`${time}T00:00`),
    description: weatherDescription(daily.weather_code?.[index]),
    weatherCode: numberOrNull(daily.weather_code?.[index]),
    minTemperature: numberOrNull(daily.temperature_2m_min?.[index]),
    maxTemperature: numberOrNull(daily.temperature_2m_max?.[index]),
    precipitation: numberOrNull(daily.precipitation_sum?.[index]),
    precipitationProbability: numberOrNull(daily.precipitation_probability_max?.[index]),
    maxWindSpeed: numberOrNull(daily.wind_speed_10m_max?.[index]),
  }))
}

function parseCurrent(data) {
  const current = data?.current
  if (!current?.time) throw new Error('Data terkini Open-Meteo tidak valid')

  return {
    time: localDate(current.time),
    interval: numberOrNull(current.interval),
    temperature: numberOrNull(current.temperature_2m),
    apparentTemperature: numberOrNull(current.apparent_temperature),
    humidity: numberOrNull(current.relative_humidity_2m),
    precipitation: numberOrNull(current.precipitation),
    cloudCover: numberOrNull(current.cloud_cover),
    windSpeed: numberOrNull(current.wind_speed_10m),
    windDirection: numberOrNull(current.wind_direction_10m),
    isDay: current.is_day === 1,
    weatherCode: numberOrNull(current.weather_code),
    description: weatherDescription(current.weather_code),
  }
}

export function parseOpenMeteoWeather(data, now = new Date()) {
  const current = parseCurrent(data)
  const hourly = parseHourly(data)
  const daily = parseDaily(data)
  const todayKey = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now)

  const forecastDays = daily.filter((day) => day.dateKey >= todayKey).slice(0, 7)
  const hourlyGroups = forecastDays.map((day) => ({
    ...day,
    entries: hourly.filter((entry) => entry.dateKey === day.dateKey),
  }))
  const history = hourly.filter((entry) => entry.time < now).slice(-72)

  return { current, forecastDays, hourlyGroups, history }
}
