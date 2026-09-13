const baseSystems = [
  { name: 'ESP32 Node Pengirim', detail: 'Sensor lapangan', state: 'Belum terhubung', icon: 'TX' },
  { name: 'LoRa', detail: 'Komunikasi radio', state: 'Belum terhubung', icon: 'LR' },
  { name: 'ESP32 Node Penerima', detail: 'Gateway penerima', state: 'Belum terhubung', icon: 'RX' },
  { name: 'Firebase', detail: 'Penyimpanan data', state: 'Belum terhubung', icon: 'FB' },
]

export default function SystemStatus({ bmkgConnected, openMeteoConnected }) {
  const systems = [...baseSystems, {
    name: 'BMKG API', detail: 'Data prakiraan cuaca',
    state: bmkgConnected ? 'Terhubung' : 'Tidak terhubung', icon: 'BM',
  }, {
    name: 'Open-Meteo API', detail: 'Prakiraan per jam & riwayat',
    state: openMeteoConnected ? 'Terhubung' : 'Tidak terhubung', icon: 'OM',
  }]

  return (
    <article className="card detail-card system-card">
      <div className="section-heading">
        <div><span className="eyebrow">KONEKTIVITAS PERANGKAT</span><h2>Status Sistem</h2></div>
        <span className="system-count">{systems.filter((item) => item.state === 'Terhubung').length}/{systems.length} aktif</span>
      </div>
      <div className="system-list">
        {systems.map((item) => {
          const connected = item.state === 'Terhubung'
          return <div className="system-row" key={item.name}><span className={`system-icon ${connected ? 'online' : ''}`}>{item.icon}</span><div><strong>{item.name}</strong><small>{item.detail}</small></div><span className={`state-pill ${connected ? 'online' : ''}`}><i />{item.state}</span></div>
        })}
      </div>
      <p className="panel-note"><span className="note-icon">i</span>Status perangkat akan aktif setelah integrasi Firebase dan LoRa dikonfigurasi.</p>
    </article>
  )
}
