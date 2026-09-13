import { useCallback, useEffect, useState } from 'react'
import { getBmkgWeather, parseBmkgWeather, parseDailyForecasts, parseHourlyForecasts } from '../services/bmkgService'

const REFRESH_INTERVAL_MS = 30 * 60 * 1000

export default function useBmkgWeather() {
  const [state, setState] = useState({ data: null, forecast: [], hourlyForecast: [], status: 'loading', error: null, lastUpdated: null })

  const refresh = useCallback(async (signal) => {
    try {
      const response = await getBmkgWeather(signal)
      const data = parseBmkgWeather(response)
      const forecast = parseDailyForecasts(response)
      const hourlyForecast = parseHourlyForecasts(response)
      setState({ data, forecast, hourlyForecast, status: 'success', error: null, lastUpdated: new Date() })
    } catch (error) {
      if (error.name === 'AbortError') return
      setState((current) => ({ ...current, status: 'error', error: 'Data cuaca BMKG sementara tidak tersedia.' }))
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const initialId = window.setTimeout(() => refresh(controller.signal), 0)
    const intervalId = window.setInterval(() => refresh(controller.signal), REFRESH_INTERVAL_MS)
    return () => {
      controller.abort()
      window.clearTimeout(initialId)
      window.clearInterval(intervalId)
    }
  }, [refresh])

  return { ...state, refresh: () => refresh() }
}
