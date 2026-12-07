import './App.css'
import Header from './components/Header'
import WaterLevelCard from './components/WaterLevelCard'
import FloodStatusCard from './components/FloodStatusCard'
import WeatherCard from './components/WeatherCard'
import OpenMeteoForecast from './components/OpenMeteoForecast'
import WeatherHistory from './components/WeatherHistory'
import CurrentOpenMeteoCard from './components/CurrentOpenMeteoCard'
import WaterLevelChart from './components/WaterLevelChart'
import SensorLevel from './components/SensorLevel'
import SystemStatus from './components/SystemStatus'
import { getEwsStatus } from './config/ewsConfig'
import useBmkgWeather from './hooks/useBmkgWeather'
import useOpenMeteoWeather from './hooks/useOpenMeteoWeather'

const sensorSnapshot = {
  waterLevel: 72,
  previousWaterLevel: 68,
  status: 'SIAGA',
  siren: false,
  timestamp: Date.now(),
}

const historyData = [
  { time: '17:00', value: 41 },
  { time: '17:15', value: 45 },
  { time: '17:30', value: 43 },
  { time: '17:45', value: 50 },
  { time: '18:00', value: 56 },
  { time: '18:15', value: 61 },
  { time: '18:30', value: 67 },
  { time: '18:45', value: 72 },
]

function App() {
  const weather = useBmkgWeather()
  const openMeteo = useOpenMeteoWeather()

  return (
    <div className="app-shell">
      <Header lastUpdated={sensorSnapshot.timestamp} />
      <main className="dashboard" id="main-content">
        <section className="location-strip" aria-label="Lokasi pemantauan">
          <div className="location-mark" aria-hidden="true"><span /></div>
          <div><span className="eyebrow">LOKASI PEMANTAUAN</span><strong>Kampus Tegalboto, Universitas Jember</strong></div>
          <p>Kel. Sumbersari · Jember, Jawa Timur</p>
        </section>
        <section className="overview-grid" aria-label="Ringkasan kondisi">
          <WaterLevelCard value={sensorSnapshot.waterLevel} previousValue={sensorSnapshot.previousWaterLevel} isSimulation />
          <FloodStatusCard status={sensorSnapshot.status} siren={sensorSnapshot.siren} isSimulation />
          <WeatherCard {...weather} />
          <CurrentOpenMeteoCard data={openMeteo.data?.current} status={openMeteo.status} error={openMeteo.error} refresh={openMeteo.refresh} />
        </section>
        <OpenMeteoForecast {...openMeteo} />
        <WeatherHistory history={openMeteo.data?.history || []} status={openMeteo.status} error={openMeteo.error} />
        <WaterLevelChart data={historyData} isSimulation />
        <section className="details-grid" aria-label="Detail sensor dan sistem">
          <SensorLevel waterLevel={sensorSnapshot.waterLevel} hasData isSimulation />
          <SystemStatus bmkgConnected={weather.status === 'success'} openMeteoConnected={openMeteo.status === 'success'} />
        </section>
      </main>
      <footer className="footer">
        <p>Early Warning System Banjir Adaptif · Universitas Jember</p>
        <p>Sumber cuaca: <strong>BMKG</strong> &amp; <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></p>
      </footer>
    </div>
  )
}

export default App
