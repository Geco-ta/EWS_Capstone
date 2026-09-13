import { useState } from 'react'
import { WeatherSymbol } from './WeatherForecast'

function formatDay(date, long = false) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: long ? 'long' : 'short', day: 'numeric', month: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(date)
}

function formatHour(date) {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta',
  }).format(date)
}

export default function OpenMeteoForecast({ data, status, error, refresh }) {
  const [selectedDate, setSelectedDate] = useState(null)
  const days = data?.forecastDays || []
  const selectedKey = days.some((day) => day.dateKey === selectedDate)
    ? selectedDate
    : days[0]?.dateKey
  const selected = data?.hourlyGroups.find((day) => day.dateKey === selectedKey)

  return (
    <section className="card openmeteo-card" aria-labelledby="openmeteo-title">
      <div className="section-heading openmeteo-heading">
        <div><span className="eyebrow">PRAKIRAAN 7 HARI · INTERVAL 1 JAM</span><h2 id="openmeteo-title">Prediksi Cuaca Open-Meteo</h2></div>
        <span className="openmeteo-source"><i className={status === 'success' ? 'online' : ''} /> Sumber: Open-Meteo</span>
      </div>

      {status === 'loading' && <div className="forecast-message"><span className="loader" /> Memuat prakiraan tujuh hari…</div>}
      {status === 'error' && !data && <div className="forecast-message error-message"><span>{error}</span><button type="button" onClick={refresh}>Coba lagi</button></div>}

      {days.length > 0 && (
        <>
          <div className="seven-day-grid" role="tablist" aria-label="Pilih hari prakiraan">
            {days.map((day, index) => (
              <button type="button" role="tab" aria-selected={day.dateKey === selectedKey} className={day.dateKey === selectedKey ? 'selected' : ''} onClick={() => setSelectedDate(day.dateKey)} key={day.dateKey}>
                <span>{index === 0 ? 'Hari ini' : formatDay(day.date)}</span>
                <WeatherSymbol description={day.description} />
                <strong>{day.maxTemperature ?? '—'}° <small>{day.minTemperature ?? '—'}°</small></strong>
                <em>{day.description}</em>
                <i>{day.precipitationProbability ?? '—'}% hujan</i>
              </button>
            ))}
          </div>

          {selected && (
            <div className="selected-hourly" role="tabpanel">
              <div className="hourly-title-row"><h3>{formatDay(selected.date, true)}</h3><span>24 prakiraan · pilih hari di atas</span></div>
              <div className="openmeteo-hourly-grid">
                {selected.entries.map((entry) => (
                  <article className="openmeteo-hour" key={entry.time.toISOString()}>
                    <time dateTime={entry.time.toISOString()}>{formatHour(entry.time)}</time>
                    <WeatherSymbol description={entry.description} />
                    <strong>{entry.temperature ?? '—'}°</strong>
                    <p>{entry.description}</p>
                    <dl><div><dt>Hujan</dt><dd>{entry.precipitationProbability ?? '—'}%</dd></div><div><dt>Kelembapan</dt><dd>{entry.humidity ?? '—'}%</dd></div><div><dt>Angin</dt><dd>{entry.windSpeed ?? '—'} km/j</dd></div></dl>
                  </article>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
