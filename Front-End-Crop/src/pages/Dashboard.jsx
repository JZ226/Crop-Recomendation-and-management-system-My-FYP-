import { useState, useEffect, useCallback } from 'react'
import MetricCard from '../Component/Matrixcard'
import PhAnalyzer from '../Component/PhpAnalyzer'
import { useAlerts } from '../context/Alertcontext'
import AlertsPanel from '../Component/Alertspanel'
import { useNavigate } from 'react-router-dom'
import { logout, getUser } from '../utils/auth'
import { apiFetch } from '../utils/api'

const sage = {
  50:  '#f2f7f2',
  100: '#d6e8d6',
  200: '#b0cfb0',
  400: '#6fa86f',
  600: '#4a7c4a',
  800: '#2e5230',
}

export default function Dashboard() {
  const [farms, setFarms]                         = useState([])
  const [activities, setActivities]               = useState([])
  const [farmsLoading, setFarmsLoading]           = useState(true)
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [farmsError, setFarmsError]               = useState(null)
  const [activitiesError, setActivitiesError]     = useState(null)
  const [soilTestsCount, setSoilTestsCount]       = useState(0)
  const { alerts }  = useAlerts()
  const [showAlerts, setShowAlerts] = useState(false)
  const navigate    = useNavigate()
  const user        = getUser()

  // ✅ Defined outside useEffect so they can be called from anywhere
  const fetchSoilTestsCount = useCallback(async () => {
    try {
      const res = await apiFetch('http://localhost:5000/api/soil-tests/count')
      if (!res.ok) return
      const data = await res.json()
      setSoilTestsCount(data.count)
    } catch (err) {
      console.error('Error fetching soil tests count:', err)
    }
  }, [])

  const fetchActivities = useCallback(async () => {
    try {
      setActivitiesLoading(true)
      const res = await apiFetch('http://localhost:5000/api/activities')
      if (!res.ok) return
      const data = await res.json()
      setActivities(data)
    } catch (err) {
      setActivitiesError(err.message)
    } finally {
      setActivitiesLoading(false)
    }
  }, [])

  // Fetch soil count on mount + every 10s
  useEffect(() => {
    fetchSoilTestsCount()
    const interval = setInterval(fetchSoilTestsCount, 10000)
    return () => clearInterval(interval)
  }, [fetchSoilTestsCount])

  // Fetch activities on mount + every 30s
  useEffect(() => {
    fetchActivities()
    const interval = setInterval(fetchActivities, 30000)
    return () => clearInterval(interval)
  }, [fetchActivities])

  // ✅ Listen for soilTestAdded event from PhAnalyzer — instant update
  useEffect(() => {
    const handler = () => {
      fetchSoilTestsCount()
      fetchActivities()
    }
    window.addEventListener('soilTestAdded', handler)
    return () => window.removeEventListener('soilTestAdded', handler)
  }, [fetchSoilTestsCount, fetchActivities])

  // Fetch farms
  useEffect(() => {
    const fetchFarms = async () => {
      try {
        setFarmsLoading(true)
        const res = await apiFetch('http://localhost:5000/api/farms')
        if (!res.ok) throw new Error('Failed to fetch farms')
        const data = await res.json()
        setFarms(data)
      } catch (err) {
        setFarmsError(err.message)
      } finally {
        setFarmsLoading(false)
      }
    }
    fetchFarms()
  }, [])

  const getDotColor = (type) => {
    switch (type) {
      case 'alert':   return '#e8a44a'
      case 'success': return sage[400]
      case 'info':    return sage[200]
      default:        return sage[400]
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div
      className="flex-1 flex flex-col gap-4 overflow-y-auto p-4 md:p-6"
      style={{ backgroundColor: sage[50] }}
    >
      {/* Header */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <h1 className="text-2xl font-medium" style={{ color: sage[800] }}>Dashboard</h1>
          <p className="text-xs mt-0.5" style={{ color: sage[400] }}>
            Welcome back, {user?.fullName || user?.username} 👋
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Total Farms"  value={farms.length} change="↑ 1 this season" />
        <MetricCard label="Soil Tests"   value={soilTestsCount} change="Till Today" />
        <MetricCard label="Active Crops" value={farms.filter(f => f.status === 'Active').length} change="Current season" />
        <div className="relative">
          <MetricCard
            label="Alerts"
            value={alerts.length}
            change={alerts.length > 0 ? 'Click to view' : 'All clear'}
            onClick={() => setShowAlerts(!showAlerts)}
          />
          {showAlerts && <AlertsPanel onClose={() => setShowAlerts(false)} />}
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 gap-3">
        <div
          className="rounded-xl p-4 border overflow-hidden"
          style={{ backgroundColor: '#fff', borderColor: sage[100], minHeight: '400px' }}
        >
          <PhAnalyzer />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

        {/* My Farms */}
        <div
          className="rounded-xl p-4 border flex flex-col"
          style={{ backgroundColor: '#fff', borderColor: sage[100] }}
        >
          <h3 className="text-sm font-medium mb-3" style={{ color: sage[800] }}>My Farms</h3>

          {farmsLoading && (
            <div className="flex flex-col gap-2 flex-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-10 rounded-lg animate-pulse"
                  style={{ backgroundColor: sage[100] }} />
              ))}
            </div>
          )}

          {!farmsLoading && farmsError && (
            <div className="flex-1 flex items-center justify-center rounded-lg p-4 text-xs text-center"
              style={{ backgroundColor: '#fff5f5', color: '#c0392b' }}>
              {farmsError}
            </div>
          )}

          {!farmsLoading && !farmsError && farms.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center rounded-lg p-6 text-center"
              style={{ backgroundColor: sage[50] }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3 text-lg"
                style={{ backgroundColor: sage[100] }}>🌱</div>
              <p className="text-sm font-medium mb-1" style={{ color: sage[800] }}>No farms yet</p>
              <p className="text-xs" style={{ color: sage[400] }}>Add your first farm to see it here</p>
            </div>
          )}

          {!farmsLoading && !farmsError && farms.length > 0 && (
            <div className="flex flex-col flex-1 justify-between">
              {farms.map((farm, i) => (
                <div key={farm.id}
                  className="flex items-center justify-between py-3"
                  style={{ borderBottom: i < farms.length - 1 ? `1px solid ${sage[50]}` : 'none' }}>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: farm.status === 'Active' ? sage[400] : '#e8a44a' }} />
                    <span className="text-sm truncate" style={{ color: sage[800] }}>{farm.name}</span>
                  </div>
                  <span className="text-xs mx-3 whitespace-nowrap" style={{ color: sage[400] }}>{farm.area}</span>
                  <span className="text-xs px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0"
                    style={farm.status === 'Active'
                      ? { backgroundColor: sage[100], color: sage[600] }
                      : { backgroundColor: '#fef3e2', color: '#b97a2a' }}>
                    {farm.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div
          className="rounded-xl p-4 border flex flex-col"
          style={{ backgroundColor: '#fff', borderColor: sage[100] }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium" style={{ color: sage[800] }}>Recent Activity</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: sage[400] }} />
              <span className="text-xs" style={{ color: sage[400] }}>Live</span>
            </div>
          </div>

          {activitiesLoading && (
            <div className="flex flex-col gap-3 flex-1">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex gap-2">
                  <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0 animate-pulse"
                    style={{ backgroundColor: sage[100] }} />
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="h-3 rounded animate-pulse" style={{ backgroundColor: sage[100] }} />
                    <div className="h-3 rounded animate-pulse w-2/3" style={{ backgroundColor: sage[100] }} />
                    <div className="h-2 rounded animate-pulse w-1/4 mt-1" style={{ backgroundColor: sage[50] }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!activitiesLoading && activitiesError && (
            <div className="flex-1 flex items-center justify-center rounded-lg p-4 text-xs text-center"
              style={{ backgroundColor: '#fff5f5', color: '#c0392b' }}>
              {activitiesError}
            </div>
          )}

          {!activitiesLoading && !activitiesError && activities.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center rounded-lg p-6 text-center"
              style={{ backgroundColor: sage[50] }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3 text-lg"
                style={{ backgroundColor: sage[100] }}>📋</div>
              <p className="text-sm font-medium mb-1" style={{ color: sage[800] }}>No activity yet</p>
              <p className="text-xs" style={{ color: sage[400] }}>
                Actions like soil tests and AI recommendations will appear here
              </p>
            </div>
          )}

          {!activitiesLoading && !activitiesError && activities.length > 0 && (
            <div className="flex flex-col flex-1 justify-between gap-2">
              {activities.map((item, i, arr) => (
                <div key={item.id} className="flex gap-2 flex-1">
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: getDotColor(item.type) }} />
                    {i < arr.length - 1 && (
                      <div className="w-px flex-1 mt-1" style={{ backgroundColor: sage[100] }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pb-2">
                    <p className="text-xs leading-relaxed break-words" style={{ color: sage[800] }}>
                      {item.text}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: sage[400] }}>{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}