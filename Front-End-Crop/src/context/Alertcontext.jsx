import { createContext, useContext, useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'
const AlertsContext = createContext()

export function AlertsProvider({ children }) {
  const [alerts, setAlerts] = useState([])

  const fetchAlerts = async () => {
    const newAlerts = []

    // ── Weather alerts ──────────────────────────────────────
    try {
      const res  = await fetch(`${API}/weather`)
      const data = await res.json()

      const current  = data?.current
      const forecast = data?.forecast?.list || []

      // Rain chance alert
      const rainItems = forecast.slice(0, 8) // next 24 hours
      const maxRain   = Math.max(...rainItems.map(f => (f.pop || 0) * 100))
      if (maxRain >= 50) {
        newAlerts.push({
          id:      'weather-rain',
          type:    'weather',
          icon:    '🌧️',
          title:   `Rain expected today — ${Math.round(maxRain)}% chance`,
          path:    '/weather',
        })
      }

      // Thunderstorm alert
      const hasStorm = forecast.slice(0, 8).some(
        f => f.weather?.[0]?.main === 'Thunderstorm'
      )
      if (hasStorm) {
        newAlerts.push({
          id:   'weather-storm',
          type: 'weather',
          icon: '⛈️',
          title: 'Thunderstorm warning for Faisalabad',
          path:  '/weather',
        })
      }

      // High humidity alert
      if (current?.main?.humidity > 80) {
        newAlerts.push({
          id:    'weather-humidity',
          type:  'weather',
          icon:  '💧',
          title: `High humidity ${current.main.humidity}% — watch for fungal diseases`,
          path:  '/weather',
        })
      }

      // Extreme heat alert
      if (current?.main?.temp > 40) {
        newAlerts.push({
          id:    'weather-heat',
          type:  'weather',
          icon:  '🌡️',
          title: `Extreme heat ${Math.round(current.main.temp)}°C — protect crops`,
          path:  '/weather',
        })
      }
    } catch (err) {
      console.error('Weather alert error:', err)
    }

    // ── News alerts ─────────────────────────────────────────
    try {
      const res     = await fetch(`${API}/news/farming`)
      const articles = await res.json()

      // Take latest 2 news articles as alerts
      articles.slice(0, 2).forEach((article, i) => {
        newAlerts.push({
          id:    `news-${i}`,
          type:  'news',
          icon:  '📰',
          title: article.title?.slice(0, 60) + '...',
          path:  '/analytics',
          tab:   'farming',
        })
      })
    } catch (err) {
      console.error('News alert error:', err)
    }

    setAlerts(newAlerts)
  }

  useEffect(() => {
    fetchAlerts()
    // Refresh every 30 minutes
    const interval = setInterval(fetchAlerts, 30 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const dismissAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  const dismissAll = () => setAlerts([])

  return (
    <AlertsContext.Provider value={{ alerts, dismissAlert, dismissAll, fetchAlerts }}>
      {children}
    </AlertsContext.Provider>
  )
}

export function useAlerts() {
  return useContext(AlertsContext)
}