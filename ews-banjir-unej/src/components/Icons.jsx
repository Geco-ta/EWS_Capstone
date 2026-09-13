export function Icon({ name, size = 22 }) {
  const paths = {
    waves: <><path d="M3 8c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M3 13c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M3 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
    cloud: <><path d="M17.5 19H7a5 5 0 1 1 1.2-9.85A7 7 0 0 1 21 13a4 4 0 0 1-3.5 6Z"/><path d="M8 22h.01M12 22h.01M16 22h.01"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    radio: <><path d="M5 16a10 10 0 0 1 0-8M8 13a5 5 0 0 1 0-2M19 8a10 10 0 0 1 0 8M16 11a5 5 0 0 1 0 2"/><circle cx="12" cy="12" r="2"/></>,
    trend: <><path d="m3 17 6-6 4 4 7-8"/><path d="M15 7h5v5"/></>,
    refresh: <><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M18 12a6 6 0 0 0-10-4L5 11M6 12a6 6 0 0 0 10 4l3-3"/></>,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
