import { WeatherSymbol } from './WeatherForecast'

function formatDay(date, index) {
  if (index === 0) return 'Hari ini'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta',
  }).format(date)
}

function formatHour(date) {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta',
  }).format(date)
}

export default function HourlyWeather({ groups, status, error }) {
  return (
    <section className="card hourly-card" aria-labelledby="hourly-title">
      <div className="section-heading hourly-heading">
        <div>
          <span className="eyebrow">RINCIAN WAKTU PRAKIRAAN</span>
          <h2 id="hourly-title">Prediksi Cuaca per Jam</h2>
        </div>
        <p>Interval resmi BMKG: <strong>3 jam</strong></p>
      </div>

      {status === 'loading' && <div className="forecast-message"><span className="loader" /> Memuat rincian waktu…</div>}
      {status === 'error' && !groups.length && <div className="forecast-message error-message">{error}</div>}
      {groups.map((group, dayIndex) => (
        <section className="hourly-day" key={group.dateKey} aria-label={`Prakiraan ${group.label || formatDay(group.date, dayIndex)}`}>
          <div className="hourly-day-heading">
            <h3>{group.label || formatDay(group.date, dayIndex)}</h3>
            <span>{group.entries.length} waktu prakiraan</span>
          </div>
          <div className="hourly-grid">
            {group.entries.map((entry) => (
              <article className="hourly-item" key={entry.forecastAt.toISOString()}>
                <time dateTime={entry.forecastAt.toISOString()}>{formatHour(entry.forecastAt)} <small>WIB</small></time>
                <WeatherSymbol description={entry.description} />
                <strong className="hourly-temperature">{entry.temperature ?? '—'}°C</strong>
                <p>{entry.description}</p>
                <dl>
                  <div><dt>Kelembapan</dt><dd>{entry.humidity ?? '—'}%</dd></div>
                  <div><dt>Angin</dt><dd>{entry.windSpeed ?? '—'} km/j</dd></div>
                  <div><dt>Arah</dt><dd>{entry.windDirection}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      ))}
      <p className="hourly-note">Setiap kartu memakai <code>local_datetime</code> dari BMKG dan ditampilkan dalam zona waktu WIB.</p>
    </section>
  )
}
