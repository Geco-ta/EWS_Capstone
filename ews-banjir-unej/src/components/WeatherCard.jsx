import { Icon } from './Icons'

function formatForecastTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return 'Waktu tidak tersedia'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
  }).format(date) + ' WIB'
}

export default function WeatherCard({ data, status, error, refresh }) {
  return (
    <article className="card metric-card weather-card">
      <div className="card-heading">
        <span className="icon-box blue"><Icon name="cloud" /></span>
        <div><span className="eyebrow">SUMBERSARI, JEMBER</span><h2>Prakiraan Terdekat</h2></div>
        <span className={`api-dot ${status === 'success' ? 'connected' : ''}`} title={status === 'success' ? 'Terhubung' : 'Tidak terhubung'} />
      </div>
      {status === 'loading' && <div className="weather-state"><span className="loader" />Memuat prakiraan cuaca…</div>}
      {status === 'error' && !data && (
        <div className="weather-state error-state"><p>{error}</p><button type="button" onClick={refresh}><Icon name="refresh" size={16} /> Coba lagi</button></div>
      )}
      {data && (
        <>
          <div className="weather-main"><div><strong>{data.description}</strong><span>{formatForecastTime(data.forecastAt)}</span></div><p><strong>{data.temperature ?? '—'}</strong>°C</p></div>
          <dl className="weather-details"><div><dt>Kelembapan</dt><dd>{data.humidity ?? '—'}%</dd></div><div><dt>Angin</dt><dd>{data.windSpeed ?? '—'} km/jam</dd></div><div><dt>Arah</dt><dd>{data.windDirection}</dd></div></dl>
        </>
      )}
      <p className="source-line">Sumber: <strong>BMKG</strong>{status === 'refreshing' && ' · memperbarui…'}</p>
    </article>
  )
}
