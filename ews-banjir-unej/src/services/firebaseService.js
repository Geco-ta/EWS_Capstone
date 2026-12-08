import { WATER_LEVEL_INTERVAL_CM, getEwsStatus } from '../config/ewsConfig'

const FIREBASE_SENSOR_URL =
  import.meta.env.VITE_FIREBASE_DATABASE_URL
    ? `${import.meta.env.VITE_FIREBASE_DATABASE_URL.replace(/\/$/, '')}/ews/sensor.json`
    : 'https://ewscapstone-default-rtdb.asia-southeast1.firebasedatabase.app/ews/sensor.json'

const POLL_INTERVAL_MS = 3000
const RX_TIMEOUT_MS = 15000 // Penerima dianggap putus jika >15 detik tidak ada update

export function decodeSensorPayload(raw) {
  if (!raw || typeof raw !== 'object') return null

  const ts = Number(raw.ts)
  const rxConnected = Number.isFinite(ts) && ts > 0 && Date.now() - ts <= RX_TIMEOUT_MS
  const txConnected = rxConnected && Number(raw.tx) === 1

  let level = null
  if (typeof raw.k === 'string' && /^[01]+$/.test(raw.k.trim())) {
    level = parseInt(raw.k.trim(), 2)
  } else if (Number.isFinite(Number(raw.level))) {
    level = Number(raw.level)
  }

  if (level === null || !Number.isFinite(level) || level < 0) {
    return {
      kodeBiner: null,
      level: null,
      waterLevel: null,
      status: 'TIDAK DIKETAHUI',
      siren: false,
      timestamp: Number.isFinite(ts) && ts > 0 ? ts : null,
      rxConnected,
      txConnected,
    }
  }

  const waterLevel = level * WATER_LEVEL_INTERVAL_CM
  const status = getEwsStatus(waterLevel)

  return {
    kodeBiner: typeof raw.k === 'string' ? raw.k.trim() : level.toString(2),
    level,
    waterLevel,
    status,
    siren: status === 'BAHAYA',
    timestamp: Number.isFinite(ts) && ts > 0 ? ts : Date.now(),
    rxConnected,
    txConnected,
  }
}

export function subscribeToSensorData(onData, onConnectionChange) {
  let active = true

  async function poll() {
    try {
      const response = await fetch(FIREBASE_SENSOR_URL, { cache: 'no-store' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const raw = await response.json()
      if (!active) return
      onConnectionChange?.(true)
      const decoded = decodeSensorPayload(raw)
      if (decoded) {
        onData?.(decoded)
      }
    } catch {
      if (!active) return
      onConnectionChange?.(false)
    }
  }

  poll()
  const intervalId = window.setInterval(poll, POLL_INTERVAL_MS)

  return () => {
    active = false
    window.clearInterval(intervalId)
  }
}

export function isFirebaseConfigured() {
  return Boolean(FIREBASE_SENSOR_URL)
}
