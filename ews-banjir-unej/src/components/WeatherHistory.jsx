function formatAxisTime(date) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short', hour: '2-digit', timeZone: 'Asia/Jakarta',
  }).format(date)
}

export default function WeatherHistory({ history, status, error }) {
  const width = 1000
  const height = 270
  const padding = { top: 28, right: 28, bottom: 42, left: 52 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  const temperatures = history.map((item) => item.temperature).filter(Number.isFinite)
  const minTemperature = temperatures.length ? Math.floor(Math.min(...temperatures) - 2) : 0
  const maxTemperature = temperatures.length ? Math.ceil(Math.max(...temperatures) + 2) : 40
  const temperatureRange = Math.max(maxTemperature - minTemperature, 1)
  const maxRain = Math.max(...history.map((item) => item.precipitation || 0), 1)
  const points = history.map((item, index) => ({
    ...item,
    x: padding.left + (index / Math.max(history.length - 1, 1)) * chartWidth,
    y: padding.top + chartHeight - (((item.temperature ?? minTemperature) - minTemperature) / temperatureRange) * chartHeight,
  }))
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const tickIndexes = [0, 24, 48, history.length - 1].filter((value, index, list) => value >= 0 && value < history.length && list.indexOf(value) === index)

  return (
    <section className="card history-card" aria-labelledby="history-title">
      <div className="section-heading">
        <div><span className="eyebrow">72 JAM SEBELUMNYA · MODEL OPEN-METEO</span><h2 id="history-title">Riwayat Cuaca 3 Hari</h2></div>
        <div className="history-legend"><span className="temperature-legend"><i /> Suhu</span><span className="rain-legend"><i /> Curah hujan</span></div>
      </div>
      {status === 'loading' && <div className="forecast-message"><span className="loader" /> Memuat riwayat cuaca…</div>}
      {status === 'error' && !history.length && <div className="forecast-message error-message">{error}</div>}
      {history.length > 0 && (
        <>
          <div className="history-summary"><span><small>Suhu terendah</small><strong>{Math.min(...temperatures)}°C</strong></span><span><small>Suhu tertinggi</small><strong>{Math.max(...temperatures)}°C</strong></span><span><small>Total hujan</small><strong>{history.reduce((sum, item) => sum + (item.precipitation || 0), 0).toFixed(1)} mm</strong></span></div>
          <div className="history-chart">
            <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik suhu dan curah hujan per jam selama tiga hari terakhir">
              {[0, .25, .5, .75, 1].map((ratio) => {
                const y = padding.top + chartHeight - ratio * chartHeight
                const label = Math.round(minTemperature + ratio * temperatureRange)
                return <g key={ratio}><line x1={padding.left} x2={padding.left + chartWidth} y1={y} y2={y} className="grid-line"/><text x={padding.left - 12} y={y + 4} textAnchor="end" className="axis-label">{label}°</text></g>
              })}
              {points.map((point) => {
                const barHeight = ((point.precipitation || 0) / maxRain) * (chartHeight * .4)
                return <rect key={point.time.toISOString()} x={point.x - 3} y={padding.top + chartHeight - barHeight} width="6" height={barHeight} rx="2" className="rain-bar" />
              })}
              <polyline points={line} className="history-line" />
              {tickIndexes.map((index) => <text key={index} x={points[index].x} y={height - 14} textAnchor={index === 0 ? 'start' : index === history.length - 1 ? 'end' : 'middle'} className="axis-label">{formatAxisTime(points[index].time)}</text>)}
            </svg>
          </div>
          <p className="history-note">Riwayat ini merupakan keluaran model Open-Meteo, bukan pengukuran stasiun cuaca di lokasi.</p>
        </>
      )}
    </section>
  )
}
