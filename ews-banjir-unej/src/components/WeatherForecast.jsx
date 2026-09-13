export function WeatherSymbol({ description }) {
  const value = description.toLowerCase()
  const rainy = value.includes('hujan') || value.includes('petir')
  const cloudy = value.includes('awan') || value.includes('kabut')

  return (
    <span className={`forecast-symbol ${rainy ? 'rainy' : cloudy ? 'cloudy' : 'sunny'}`} aria-hidden="true">
      <i className="sun" />
      {(rainy || cloudy) && <i className="cloud" />}
      {rainy && <i className="rain" />}
    </span>
  )
}

function formatDay(date, index) {
  if (index === 0) return 'Hari ini'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', timeZone: 'Asia/Jakarta',
  }).format(date)
}

function formatDate(date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta',
  }).format(date)
}

export default function WeatherForecast({ forecast, status, error }) {
  return (
    <section className="card forecast-card" aria-labelledby="forecast-title">
      <div className="section-heading forecast-heading">
        <div>
          <span className="eyebrow">PRAKIRAAN 3 HARI · SUMBERSARI</span>
          <h2 id="forecast-title">Prediksi Cuaca BMKG</h2>
        </div>
        <span className="forecast-source"><i className={status === 'success' ? 'online' : ''} /> Sumber: BMKG</span>
      </div>

      {status === 'loading' && <div className="forecast-message"><span className="loader" /> Menyiapkan prakiraan cuaca…</div>}
      {status === 'error' && !forecast.length && <div className="forecast-message error-message">{error}</div>}
      {forecast.length > 0 && (
        <div className="forecast-grid">
          {forecast.map((day, index) => (
            <article className={`forecast-day forecast-day-${index + 1}`} key={day.dateKey}>
              <div className="forecast-date"><strong>{formatDay(day.date, index)}</strong><span>{formatDate(day.date)}</span></div>
              <WeatherSymbol description={day.description} />
              <div className="forecast-condition"><strong>{day.description}</strong><span>{day.slots} periode prakiraan</span></div>
              <div className="forecast-temperature"><strong>{day.maxTemperature ?? '—'}°</strong><span>{day.minTemperature ?? '—'}°</span></div>
              <dl>
                <div><dt>Kelembapan maks.</dt><dd>{day.maxHumidity ?? '—'}%</dd></div>
                <div><dt>Angin maks.</dt><dd>{day.maxWindSpeed ?? '—'} km/jam</dd></div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
