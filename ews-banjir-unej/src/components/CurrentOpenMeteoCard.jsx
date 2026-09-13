import { Icon } from './Icons'
import { WeatherSymbol } from './WeatherForecast'

function formatTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta',
  }).format(date)
}

function compassDirection(degrees) {
  if (!Number.isFinite(degrees)) return '—'
  const points = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL']
  return points[Math.round(degrees / 45) % 8]
}

export default function CurrentOpenMeteoCard({ data, status, error, refresh }) {
  return (
    <article className="card metric-card current-weather-card">
      <div className="card-heading">
        <span className="icon-box current"><Icon name="cloud" /></span>
        <div><span className="eyebrow">ESTIMASI TERKINI</span><h2>Cuaca Saat Ini</h2></div>
        <span className={`live-badge ${status === 'success' ? 'online' : ''}`}><i /> {status === 'success' ? 'TERKINI' : 'OFFLINE'}</span>
      </div>
      {status === 'loading' && <div className="weather-state"><span className="loader" />Memuat kondisi terkini…</div>}
      {status === 'error' && !data && <div className="weather-state error-state"><p>{error}</p><button type="button" onClick={refresh}><Icon name="refresh" size={16} /> Coba lagi</button></div>}
      {data && (
        <>
          <div className="current-weather-main">
            <WeatherSymbol description={data.description} />
            <div><strong>{data.temperature ?? '—'}°C</strong><span>Terasa {data.apparentTemperature ?? '—'}°C</span></div>
            <p>{data.description}<small>{data.isDay ? 'Siang' : 'Malam'} · {formatTime(data.time)} WIB</small></p>
          </div>
          <dl className="current-weather-details">
            <div><dt>Kelembapan</dt><dd>{data.humidity ?? '—'}%</dd></div>
            <div><dt>Hujan</dt><dd>{data.precipitation ?? '—'} mm</dd></div>
            <div><dt>Angin</dt><dd>{data.windSpeed ?? '—'} km/j · {compassDirection(data.windDirection)}</dd></div>
          </dl>
        </>
      )}
      <p className="source-line">Model terkini · <strong>Open-Meteo</strong></p>
    </article>
  )
}
