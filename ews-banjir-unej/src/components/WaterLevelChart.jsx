import { WATER_LEVEL_INTERVAL_CM, WATER_MAX_CM } from '../config/ewsConfig'
import { Icon } from './Icons'

export default function WaterLevelChart({ data, isSimulation }) {
  const width = 1000
  const height = 260
  const padding = { top: 24, right: 22, bottom: 42, left: 56 }
  const chartW = width - padding.left - padding.right
  const chartH = height - padding.top - padding.bottom
  const points = data.map((item, index) => ({
    ...item,
    x: padding.left + (index / Math.max(data.length - 1, 1)) * chartW,
    y: padding.top + chartH - (item.value / WATER_MAX_CM) * chartH,
  }))
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `${padding.left},${padding.top + chartH} ${line} ${padding.left + chartW},${padding.top + chartH}`

  return (
    <section className="card chart-card">
      <div className="section-heading">
        <div><span className="eyebrow">PEMANTAUAN BERKALA</span><h2>Grafik Real-time Ketinggian Air</h2></div>
        <div className="chart-meta"><span><i /> Ketinggian air</span>{isSimulation && <span className="simulation-badge">DATA SIMULASI</span>}</div>
      </div>
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik ketinggian air dalam sentimeter dari pukul 17 hingga 18.45">
          <defs><linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13b8cc" stopOpacity=".28"/><stop offset="1" stopColor="#13b8cc" stopOpacity=".02"/></linearGradient></defs>
          {[0, 6, 12, 18, 24, 30].map((tick) => {
            const y = padding.top + chartH - (tick / WATER_MAX_CM) * chartH
            return <g key={tick}><line x1={padding.left} x2={padding.left + chartW} y1={y} y2={y} className="grid-line"/><text x={padding.left - 14} y={y + 4} textAnchor="end" className="axis-label">{tick}</text></g>
          })}
          <text x="14" y="135" transform="rotate(-90 14 135)" className="axis-title">Ketinggian (cm)</text>
          <polygon points={area} fill="url(#areaGradient)" />
          <polyline points={line} className="chart-line" />
          {points.map((point, index) => <g key={point.time}><circle cx={point.x} cy={point.y} r={index === points.length - 1 ? 6 : 3.5} className={index === points.length - 1 ? 'last-point' : 'chart-point'}/><text x={point.x} y={height - 14} textAnchor="middle" className={`axis-label ${index % 2 ? 'hide-mobile' : ''}`}>{point.time}</text></g>)}
        </svg>
        <div className="current-value"><Icon name="trend" size={17} /><span>Terakhir</span><strong>{data.at(-1)?.value ?? '—'} cm</strong></div>
      </div>
    </section>
  )
}
