const baseSystems = [
  { name: 'ESP32 Node Pengirim', detail: 'Sensor lapangan', icon: 'TX' },
  { name: 'LoRa', detail: 'Komunikasi radio', icon: 'LR' },
  { name: 'ESP32 Node Penerima', detail: 'Gateway penerima', icon: 'RX' },
]

export default function SystemStatus({ bmkgConnected, firebaseConnected, hasLiveSensor }) {
  const systems = [
    ...baseSystems.map((item) => ({
      ...item,
      state: hasLiveSensor ? 'Terhubung' : 'Belum terhubung',
    })),
    {
      name: 'Firebase', detail: 'Penyimpanan data',
      state: firebaseConnected ? 'Terhubung' : 'Tidak terhubung', icon: 'FB',
    },
    {
      name: 'BMKG API', detail: 'Data prakiraan cuaca',
      state: bmkgConnected ? 'Terhubung' : 'Tidak terhubung', icon: 'BM',
    },
  ]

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
