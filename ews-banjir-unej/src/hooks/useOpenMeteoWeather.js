import { useCallback, useEffect, useState } from 'react'
import { getOpenMeteoWeather, parseOpenMeteoWeather } from '../services/openMeteoService'

const REFRESH_INTERVAL_MS = 10 * 60 * 1000

export default function useOpenMeteoWeather() {
  const [state, setState] = useState({ data: null, status: 'loading', error: null, lastUpdated: null })

  const refresh = useCallback(async (signal) => {
    try {
      const response = await getOpenMeteoWeather(signal)
      setState({ data: parseOpenMeteoWeather(response), status: 'success', error: null, lastUpdated: new Date() })
    } catch (error) {
      if (error.name === 'AbortError') return
      setState((current) => ({ ...current, status: 'error', error: 'Data Open-Meteo sementara tidak tersedia.' }))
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
