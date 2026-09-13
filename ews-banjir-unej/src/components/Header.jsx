import { Icon } from './Icons'

function formatTime(timestamp) {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    timeZone: 'Asia/Jakarta', hour12: false,
  }).format(timestamp)
}

export default function Header({ lastUpdated }) {
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Lewati ke konten</a>
      <div className="header-inner">
        <div className="brand-mark" aria-hidden="true"><Icon name="waves" size={28} /></div>
        <div className="brand-copy">
          <div className="brand-line"><h1>EWS BANJIR</h1><span>UNIVERSITAS JEMBER</span></div>
          <p>Sistem Monitoring Ketinggian Air dan Peringatan Dini Banjir</p>
        </div>
        <div className="connection-summary">
          <span className="connection-pill"><i /> Mode Simulasi</span>
          <span className="updated-at"><Icon name="clock" size={15} /> Diperbarui: {formatTime(lastUpdated)} WIB</span>
        </div>
      </div>
    </header>
  )
}
