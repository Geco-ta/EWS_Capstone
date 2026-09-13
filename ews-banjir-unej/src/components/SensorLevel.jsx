const LEVELS = Array.from({ length: 10 }, (_, index) => 100 - index * 10)

export default function SensorLevel({ waterLevel, hasData, isSimulation }) {
  return (
    <article className="card detail-card">
      <div className="section-heading">
        <div><span className="eyebrow">10 TITIK PENGUKURAN</span><h2>Status Sensor</h2></div>
        {isSimulation && <span className="simulation-badge">SIMULASI</span>}
      </div>
      <div className="sensor-body">
        <div className="sensor-gauge" aria-label="Visual level sensor">
          <div className="gauge-rail"><span style={{ height: hasData ? `${Math.min(Math.max(waterLevel, 0), 100)}%` : '0%' }} /></div>
          <div className="gauge-levels">
            {LEVELS.map((level) => {
              const active = hasData && waterLevel >= level
              return <div className={active ? 'active' : ''} key={level}><strong>{level}</strong><small>cm</small><i /><span>{active ? 'TERDETEKSI' : '—'}</span></div>
            })}
          </div>
        </div>
        <p className="panel-note"><span className="note-icon">i</span>Titik aktif mengikuti ketinggian air yang diterima sensor.</p>
      </div>
    </article>
  )
}
