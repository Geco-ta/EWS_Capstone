import { WATER_MAX_CM } from '../config/ewsConfig'
import { Icon } from './Icons'

export default function WaterLevelCard({ value, previousValue, isSimulation }) {
  const safeValue = Number.isFinite(value) ? value : null
  const change = safeValue !== null && Number.isFinite(previousValue) ? safeValue - previousValue : null

  return (
    <article className="card metric-card water-card">
      <div className="card-heading">
        <span className="icon-box cyan"><Icon name="waves" /></span>
        <div><span className="eyebrow">SENSOR ULTRASONIK</span><h2>Ketinggian Air</h2></div>
        {isSimulation && <span className="simulation-badge">DATA SIMULASI</span>}
      </div>
      <div className="water-reading"><strong>{safeValue ?? '—'}</strong><span>cm</span></div>
      <div className="level-track" aria-label={safeValue === null ? 'Data belum tersedia' : `Ketinggian ${safeValue} sentimeter`}>
        <span style={{ width: `${Math.min(Math.max(safeValue ?? 0, 0), WATER_MAX_CM) / WATER_MAX_CM * 100}%` }} />
      </div>
      {change !== null && change !== 0 && (
        <p className={`change ${change > 0 ? 'up' : 'down'}`}><Icon name="trend" size={17} /> {change > 0 ? 'Naik' : 'Turun'} {Math.abs(change)} cm dari pembacaan sebelumnya</p>
      )}
    </article>
  )
}
