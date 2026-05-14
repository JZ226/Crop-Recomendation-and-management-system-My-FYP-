import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'

const weatherIcons = {
  Clear:       '☀️',
  Clouds:      '☁️',
  Rain:        '🌧️',
  Drizzle:     '🌦️',
  Thunderstorm:'⛈️',
  Snow:        '❄️',
  Mist:        '🌫️',
  Fog:         '🌫️',
  Haze:        '🌫️',
}

const farmingTips = {
  Clear:        '✅ Great day for field work, irrigation, and harvesting.',
  Clouds:       '✅ Good conditions for planting and spraying pesticides.',
  Rain:         '⚠️ Avoid spraying. Check drainage. Good for soil moisture.',
  Drizzle:      '⚠️ Light rain — monitor soil moisture levels.',
  Thunderstorm: '❌ Stay indoors. Secure equipment and livestock.',
  Snow:         '❌ Protect crops from frost. Cover sensitive plants.',
  Mist:         '⚠️ Watch for fungal diseases in humid conditions.',
  Fog:          '⚠️ Delay spraying until fog clears.',
  Haze:         '⚠️ Monitor air quality. Limit outdoor work.',
}

function StatCard({ icon, label, value, unit, bg }) {
  return (
    <div className={`${bg} rounded-2xl p-4 flex flex-col gap-1`}>
      <span className="text-xl">{icon}</span>
      <span className="text-xs text-gray-500 mt-1">{label}</span>
      <div className="flex items-end gap-1">
        <span className="text-2xl font-semibold text-gray-800">{value}</span>
        <span className="text-xs text-gray-400 mb-1">{unit}</span>
      </div>
    </div>
  )
}

export default function Weather() {
  const [weather,  setWeather]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [lastUpdate, setLastUpdate] = useState(null)

  const fetchWeather = async () => {
    try {
      setLoading(true)
      setError(null)
      const res  = await fetch(`${API}/weather`)
      if (!res.ok) throw new Error('Failed to fetch weather')
      const data = await res.json()
      setWeather(data)
      setLastUpdate(new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeather()
    // Auto refresh every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  // Process forecast — get one entry per day (12:00 PM)
  const getDailyForecast = () => {
    if (!weather?.forecast?.list) return []
    const days = {}
    weather.forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000)
      const day  = date.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })
      if (!days[day] && date.getHours() >= 11 && date.getHours() <= 13) {
        days[day] = item
      }
    })
    // fallback: just take first entry per day
    if (Object.keys(days).length === 0) {
      weather.forecast.list.forEach(item => {
        const date = new Date(item.dt * 1000)
        const day  = date.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })
        if (!days[day]) days[day] = item
      })
    }
    return Object.entries(days).slice(0, 5)
  }

  const current     = weather?.current
  const mainWeather = current?.weather?.[0]?.main || 'Clear'
  const tip         = farmingTips[mainWeather] || '🌱 Check local conditions before farm work.'
  const dailyForecast = getDailyForecast()

  // Loading skeleton
  if (loading) return (
    <div className="flex-1 p-6 flex flex-col gap-5">
      <div className="h-6 bg-gray-100 rounded w-1/4 animate-pulse" />
      <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse h-48" />
      <div className="grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse h-28" />
        ))}
      </div>
    </div>
  )

  return (
    <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-800">Weather</h1>
          <p className="text-sm text-gray-400">
            Faisalabad, Punjab · {lastUpdate ? `Updated at ${lastUpdate}` : ''}
          </p>
        </div>
        <button
          onClick={fetchWeather}
          className="text-xs text-green-600 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-100">
          ⚠️ {error}
          <button onClick={() => setError(null)} className="ml-3 underline text-xs">dismiss</button>
        </div>
      )}

      {current && (
        <>
          {/* Main Weather Card */}
          <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-6xl font-light mb-2">
                  {Math.round(current.main.temp)}°C
                </div>
                <div className="text-green-200 text-sm capitalize mb-1">
                  {current.weather[0].description}
                </div>
                <div className="text-green-300 text-xs">
                  Feels like {Math.round(current.main.feels_like)}°C
                </div>
              </div>
              <div className="text-right">
                <div className="text-8xl mb-2">
                  {weatherIcons[mainWeather] || '🌤️'}
                </div>
                <div className="text-green-200 text-xs">
                  H: {Math.round(current.main.temp_max)}° · L: {Math.round(current.main.temp_min)}°
                </div>
              </div>
            </div>

            {/* Farming tip inside main card */}
            <div className="mt-4 bg-white bg-opacity-10 rounded-xl px-4 py-3 text-sm text-green-500">
              🌾 <span className="font-medium">Farming Tip:</span> {tip}
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard
              icon="💧" label="Humidity"
              value={current.main.humidity} unit="%"
              bg="bg-blue-50"
            />
            <StatCard
              icon="💨" label="Wind Speed"
              value={current.wind.speed} unit="m/s"
              bg="bg-gray-50"
            />
            <StatCard
              icon="🌡️" label="Pressure"
              value={current.main.pressure} unit="hPa"
              bg="bg-orange-50"
            />
            <StatCard
              icon="👁️" label="Visibility"
              value={((current.visibility || 0) / 1000).toFixed(1)} unit="km"
              bg="bg-green-50"
            />
          </div>

          {/* 5 Day Forecast */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <h3 className="text-sm font-medium text-gray-800 mb-4">5-Day Forecast</h3>
            <div className="grid grid-cols-5 gap-3">
              {dailyForecast.map(([day, item], i) => (
                <div key={i}
                  className="flex flex-col items-center gap-2 bg-gray-50 rounded-xl p-3 hover:bg-green-50 transition-colors">
                  <span className="text-xs font-medium text-gray-600">{day.split(',')[0]}</span>
                  <span className="text-2xl">{weatherIcons[item.weather[0].main] || '🌤️'}</span>
                  <span className="text-xs text-gray-500 capitalize text-center">
                    {item.weather[0].description}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">
                    {Math.round(item.main.temp)}°C
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-blue-400">💧</span>
                    <span className="text-xs text-gray-400">{item.main.humidity}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sunrise / Sunset */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-4">
              <span className="text-4xl">🌅</span>
              <div>
                <div className="text-xs text-gray-400 mb-1">Sunrise</div>
                <div className="text-lg font-semibold text-gray-800">
                  {new Date(current.sys.sunrise * 1000).toLocaleTimeString('en-PK', {
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
                <div className="text-xs text-gray-400">Best time to start field work</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-4">
              <span className="text-4xl">🌇</span>
              <div>
                <div className="text-xs text-gray-400 mb-1">Sunset</div>
                <div className="text-lg font-semibold text-gray-800">
                  {new Date(current.sys.sunset * 1000).toLocaleTimeString('en-PK', {
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
                <div className="text-xs text-gray-400">End field work before sunset</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}