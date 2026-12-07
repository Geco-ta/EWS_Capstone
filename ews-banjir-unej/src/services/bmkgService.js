const BMKG_PROXY_URL =
  '/api/bmkg/publik/prakiraan-cuaca?adm4=35.09.21.1002'
const BMKG_DIRECT_URL =
  'https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=35.09.21.1002'

const REQUEST_TIMEOUT_MS = 10_000

export async function getBmkgWeather(signal) {
  const controller = new AbortController()
  const abortFromCaller = () => controller.abort()
  signal?.addEventListener('abort', abortFromCaller, { once: true })
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    let response = await fetch(BMKG_PROXY_URL, { signal: controller.signal })
    if (!response.ok) {
      response = await fetch(BMKG_DIRECT_URL, { signal: controller.signal })
    }
    if (!response.ok) throw new Error(`BMKG request gagal: ${response.status}`)
    return await response.json()
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

function flattenForecasts(data) {
  if (!data || !Array.isArray(data.data)) return []
  return data.data.flatMap((area) =>
    Array.isArray(area.cuaca) ? area.cuaca.flat(Infinity) : [],
  )
}

function toJakartaDate(localDateTime) {
  return new Date(`${localDateTime.replace(' ', 'T')}+07:00`)
}

function parseForecastItem(forecast) {
  const temperature = Number(forecast.t)
  const humidity = Number(forecast.hu)
  const windSpeed = Number(forecast.ws)

  return {
    description: String(forecast.weather_desc || 'Kondisi tidak tersedia'),
    temperature: Number.isFinite(temperature) ? temperature : null,
    humidity: Number.isFinite(humidity) ? humidity : null,
    windSpeed: Number.isFinite(windSpeed) ? windSpeed : null,
    windDirection: forecast.wd ? String(forecast.wd) : '—',
    forecastAt: toJakartaDate(forecast.local_datetime),
  }
}

export function selectNearestForecast(data, now = new Date()) {
  const forecasts = flattenForecasts(data).filter(
    (item) => item && typeof item === 'object' && item.local_datetime,
  )
  if (!forecasts.length) return null

  return forecasts.reduce((nearest, item) => {
    const itemTime = toJakartaDate(item.local_datetime).getTime()
    const nearestTime = toJakartaDate(nearest.local_datetime).getTime()
    return Math.abs(itemTime - now.getTime()) < Math.abs(nearestTime - now.getTime())
      ? item
      : nearest
  })
}

export function parseBmkgWeather(data, now = new Date()) {
  const forecast = selectNearestForecast(data, now)
  if (!forecast) throw new Error('Prakiraan BMKG tidak ditemukan')

  return parseForecastItem(forecast)
}

export function parseDailyForecasts(data) {
  const forecasts = flattenForecasts(data)
    .filter((item) => item?.local_datetime)
    .map(parseForecastItem)
    .filter((item) => !Number.isNaN(item.forecastAt.getTime()))
    .sort((a, b) => a.forecastAt - b.forecastAt)

  const days = new Map()
  for (const forecast of forecasts) {
    const dayKey = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(forecast.forecastAt)
    const entries = days.get(dayKey) || []
    entries.push(forecast)
    days.set(dayKey, entries)
  }

  return Array.from(days.entries()).slice(0, 3).map(([dateKey, entries]) => {
    const representative = entries.reduce((nearest, item) => {
      const hour = Number(new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jakarta', hour: 'numeric', hourCycle: 'h23',
      }).format(item.forecastAt))
      const nearestHour = Number(new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jakarta', hour: 'numeric', hourCycle: 'h23',
      }).format(nearest.forecastAt))
      return Math.abs(hour - 12) < Math.abs(nearestHour - 12) ? item : nearest
    })
    const temperatures = entries.map((item) => item.temperature).filter(Number.isFinite)
    const humidities = entries.map((item) => item.humidity).filter(Number.isFinite)
    const winds = entries.map((item) => item.windSpeed).filter(Number.isFinite)

    return {
      date: representative.forecastAt,
      dateKey,
      description: representative.description,
      minTemperature: temperatures.length ? Math.min(...temperatures) : null,
      maxTemperature: temperatures.length ? Math.max(...temperatures) : null,
      maxHumidity: humidities.length ? Math.max(...humidities) : null,
      maxWindSpeed: winds.length ? Math.max(...winds) : null,
      slots: entries.length,
    }
  })
}

export function parseHourlyForecasts(data) {
  const groups = new Map()
  const forecasts = flattenForecasts(data)
    .filter((item) => item?.local_datetime)
    .map(parseForecastItem)
    .filter((item) => !Number.isNaN(item.forecastAt.getTime()))
    .sort((a, b) => a.forecastAt - b.forecastAt)

  for (const forecast of forecasts) {
    const dateKey = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(forecast.forecastAt)
    const entries = groups.get(dateKey) || []
    entries.push(forecast)
    groups.set(dateKey, entries)
  }

  return Array.from(groups.entries()).slice(0, 3).map(([dateKey, entries]) => ({
    dateKey,
    date: entries[0].forecastAt,
    entries,
  }))
}
