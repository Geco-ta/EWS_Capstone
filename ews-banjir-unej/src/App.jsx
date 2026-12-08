import { useEffect, useState } from 'react'
import './App.css'
import Header from './components/Header'
import WaterLevelCard from './components/WaterLevelCard'
import FloodStatusCard from './components/FloodStatusCard'
import WeatherCard from './components/WeatherCard'
import WeatherForecast from './components/WeatherForecast'
import HourlyWeather from './components/HourlyWeather'
import WaterLevelChart from './components/WaterLevelChart'
import SensorLevel from './components/SensorLevel'
import SystemStatus from './components/SystemStatus'
import { getEwsStatus } from './config/ewsConfig'
import useBmkgWeather from './hooks/useBmkgWeather'
import { subscribeToSensorData } from './services/firebaseService'

function formatClock(timestamp) {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(new Date(timestamp))
}

function App() {
  const weather = useBmkgWeather()
  const [firebaseConnected, setFirebaseConnected] = useState(false)
  const [rxConnected, setRxConnected] = useState(false)
  const [txConnected, setTxConnected] = useState(false)
  const [sensor, setSensor] = useState({
    waterLevel: null,
    previousWaterLevel: null,
    status: 'TIDAK DIKETAHUI',
    siren: false,
    timestamp: null,
  })
  const [historyData, setHistoryData] = useState([])

  useEffect(() => {
    return subscribeToSensorData(
      (decoded) => {
        setRxConnected(decoded.rxConnected)
        setTxConnected(decoded.txConnected)

        if (decoded.waterLevel !== null) {
          setSensor((prev) => ({
            waterLevel: decoded.waterLevel,
            previousWaterLevel: prev.waterLevel,
            status: decoded.status || getEwsStatus(decoded.waterLevel),
            siren: decoded.siren,
            timestamp: decoded.timestamp,
          }))
          if (decoded.txConnected) {
            setHistoryData((prev) => {
              const next = [...prev, { time: formatClock(decoded.timestamp), value: decoded.waterLevel }]
              return next.slice(-10)
            })
          }
        }
      },
      (connected) => {
        setFirebaseConnected(connected)
        if (!connected) {
          setRxConnected(false)
          setTxConnected(false)
        }
      },
    )
  }, [])

  const hasLiveSensor = sensor.waterLevel !== null

  return (
    <div className="app-shell">
      <Header lastUpdated={sensor.timestamp} />
      <main className="dashboard" id="main-content">
        <section className="location-strip" aria-label="Lokasi pemantauan">
          <div className="location-mark" aria-hidden="true"><span /></div>
          <div><span className="eyebrow">LOKASI PEMANTAUAN</span><strong>Kampus Tegalboto, Universitas Jember</strong></div>
          <p>Kel. Sumbersari · Jember, Jawa Timur</p>
        </section>
        <section className="overview-grid" aria-label="Ringkasan kondisi">
          <WaterLevelCard value={sensor.waterLevel} previousValue={sensor.previousWaterLevel} isSimulation={false} />
          <FloodStatusCard status={sensor.status} siren={sensor.siren} isSimulation={false} />
          <WeatherCard {...weather} />
        </section>
        <WeatherForecast forecast={weather.forecast} status={weather.status} error={weather.error} />
        <HourlyWeather groups={weather.hourlyForecast} status={weather.status} error={weather.error} />
        <WaterLevelChart data={historyData} isSimulation={false} />
        <section className="details-grid" aria-label="Detail sensor dan sistem">
          <SensorLevel waterLevel={sensor.waterLevel ?? 0} hasData={hasLiveSensor} isSimulation={false} />
          <SystemStatus
            bmkgConnected={weather.status === 'success'}
            firebaseConnected={firebaseConnected}
            rxConnected={rxConnected}
            txConnected={txConnected}
          />
        </section>
      </main>
      <footer className="footer">
        <p>Early Warning System Banjir Adaptif · Universitas Jember</p>
        <p>Sumber cuaca: <strong>BMKG</strong></p>
      </footer>
    </div>
  )
}

export default App
