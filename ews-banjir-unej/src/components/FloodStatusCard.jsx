import { normalizeEwsStatus } from '../config/ewsConfig'
import { Icon } from './Icons'

export default function FloodStatusCard({ status, siren, isSimulation }) {
  const normalized = normalizeEwsStatus(status)
  const tone = normalized.toLowerCase().replaceAll(' ', '-')

  return (
    <article className={`card metric-card status-card status-${tone}`}>
      <div className="card-heading">
        <span className="icon-box amber"><Icon name="shield" /></span>
        <div><span className="eyebrow">STATUS EWS</span><h2>Kondisi Banjir</h2></div>
        {isSimulation && <span className="simulation-badge">SIMULASI</span>}
      </div>
      <div className="status-main"><span className="status-dot" aria-hidden="true" /><strong>{normalized}</strong></div>
      <div className="siren-row"><span><Icon name="radio" size={18} /> Sirine Peringatan</span><strong className={siren ? 'siren-on' : ''}>{siren ? 'AKTIF' : 'MATI'}</strong></div>
    </article>
  )
}
