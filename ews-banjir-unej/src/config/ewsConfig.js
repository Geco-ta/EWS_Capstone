export const EWS_THRESHOLDS = {
  // Isi setelah batas resmi sistem ditentukan.
  siaga: null,
  bahaya: null,
}

export const ALLOWED_STATUSES = ['AMAN', 'SIAGA', 'BAHAYA']

export function normalizeEwsStatus(status) {
  return ALLOWED_STATUSES.includes(status) ? status : 'TIDAK DIKETAHUI'
}
