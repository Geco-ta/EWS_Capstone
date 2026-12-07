export const WATER_MAX_CM = 30
export const WATER_LEVEL_COUNT = 10
export const WATER_LEVEL_INTERVAL_CM = 3

export const EWS_THRESHOLDS = {
  siaga: 12,
  bahaya: 21,
}

export function getEwsStatus(waterLevelCm) {
  const value = Number(waterLevelCm)

  if (!Number.isFinite(value) || value < 0) return 'TIDAK DIKETAHUI'
  if (value <= EWS_THRESHOLDS.siaga) return 'AMAN'
  if (value <= EWS_THRESHOLDS.bahaya) return 'SIAGA'
  if (value <= WATER_MAX_CM) return 'BAHAYA'
  return 'BAHAYA'
}

export const ALLOWED_STATUSES = ['AMAN', 'SIAGA', 'BAHAYA']

export function normalizeEwsStatus(status) {
  return ALLOWED_STATUSES.includes(status) ? status : 'TIDAK DIKETAHUI'
}
