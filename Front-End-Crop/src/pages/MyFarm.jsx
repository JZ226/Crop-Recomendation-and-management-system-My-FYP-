import { useState, useEffect } from 'react'
import { apiFetch } from '../utils/api'
const API = 'http://localhost:5000/api'

export default function MyFarms() {
  const [farms, setFarms]       = useState([])
  const [selected, setSelected] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState(null)
  const [newFarm, setNewFarm] = useState({
  name: '', area: '', region: 'Faisalabad',
  currentCrop: '',
})

  // ─── Fetch farms from backend ───────────────────────────────
  const fetchFarms = async () => {
    try {
      setLoading(true)
     const res = await apiFetch(`${API}/farms`)
      if (!res.ok) throw new Error('Failed to fetch farms')
      const data = await res.json()
      setFarms(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFarms()
  }, [])

  // ─── Handlers ───────────────────────────────────────────────
  function handleChange(e) {
    setNewFarm({ ...newFarm, [e.target.name]: e.target.value })
  }

  const handleAddFarm = async () => {
   if (!newFarm.name || !newFarm.area || !newFarm.currentCrop) return
    try {
      setSaving(true)
     const res = await apiFetch(`${API}/farms`, {
        method:  'POST',
       body: JSON.stringify({
  name:         newFarm.name,
  area:         `${newFarm.area} acres`,
  region:       newFarm.region,
  status:       'Active',
  current_crop: newFarm.currentCrop,
}),
      })
      if (!res.ok) throw new Error('Failed to add farm')
      await fetchFarms()         // refresh list from backend
      setShowForm(false)
      setNewFarm({
        name: '', area: '', region: 'Faisalabad',
        ph: '', nitrogen: '', phosphorus: '', potassium: '',
        currentCrop: '',
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      const res = await apiFetch(`${API}/farms/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete farm')
      await fetchFarms()         // refresh list from backend
      if (selected?.id === id) setSelected(null)
    } catch (err) {
      setError(err.message)
    }
  }

  // ─── Computed values ────────────────────────────────────────
  const totalAcres  = farms.reduce((sum, f) => sum + (parseFloat(f.area) || 0), 0)
  const activeFarms = farms.filter(f => f.status === 'Active').length

  const getStatusColor = (status) =>
    status === 'Active' ? 'bg-green-700' : 'bg-orange-500'

  return (
    <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-800">My Farms</h1>
          <p className="text-sm text-gray-400">Manage and monitor all your farms</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors"
        >
          {showForm ? '✕ Cancel' : '+ Add Farm'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-100">
          ⚠️ {error}
          <button onClick={() => setError(null)} className="ml-3 underline text-xs">dismiss</button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="text-xs text-gray-400 mb-1">Total Farms</div>
          <div className="text-2xl font-medium text-gray-800">
            {loading ? '—' : farms.length}
          </div>
          <div className="text-xs text-green-700 mt-1">↑ Growing</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="text-xs text-gray-400 mb-1">Total Area</div>
          <div className="text-2xl font-medium text-gray-800">
            {loading ? '—' : totalAcres}
          </div>
          <div className="text-xs text-green-700 mt-1">acres total</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="text-xs text-gray-400 mb-1">Active Farms</div>
          <div className="text-2xl font-medium text-gray-800">
            {loading ? '—' : activeFarms}
          </div>
          <div className="text-xs text-green-700 mt-1">of {farms.length} farms</div>
        </div>
      </div>

      {/* Add Farm Form */}
      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-green-200">
          <h3 className="text-sm font-medium text-gray-800 mb-4">Add New Farm</h3>
<div className="grid grid-cols-2 gap-4">

  <div>
    <label className="text-xs text-gray-400 mb-1 block">Farm Name *</label>
    <input
      name="name" value={newFarm.name}
      onChange={handleChange} placeholder="e.g. West Field"
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
    />
  </div>

  <div>
    <label className="text-xs text-gray-400 mb-1 block">Area (acres) *</label>
    <input
      name="area" value={newFarm.area} type="number"
      onChange={handleChange} placeholder="e.g. 5"
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
    />
  </div>

  <div>
    <label className="text-xs text-gray-400 mb-1 block">Region</label>
    <select
      name="region" value={newFarm.region}
      onChange={handleChange}
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
    >
      {['Faisalabad','Lahore','Multan','Gujranwala','Bahawalpur','Sahiwal'].map(r => (
        <option key={r} value={r}>{r}</option>
      ))}
    </select>
  </div>

  <div>
    <label className="text-xs text-gray-400 mb-1 block">Current Crop *</label>
    <input
      name="currentCrop" value={newFarm.currentCrop}
      onChange={handleChange} placeholder="e.g. Wheat"
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
    />
  </div>

</div>

          <button
            onClick={handleAddFarm}
            disabled={saving}
            className="mt-4 bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Farm →'}
          </button>
        </div>
      )}

      {/* Farms List + Detail */}
      <div className="grid grid-cols-5 gap-5">

        {/* Farm Cards */}
        <div className="col-span-2 flex flex-col gap-3">

          {/* Loading skeletons */}
          {loading && [1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/2 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-2 bg-gray-100 rounded w-full" />
            </div>
          ))}

          {/* Empty state */}
          {!loading && farms.length === 0 && (
            <div className="bg-white rounded-xl p-10 border border-gray-100 text-center">
              <div className="text-4xl mb-3">🌱</div>
              <p className="text-sm text-gray-500 font-medium mb-1">No farms yet</p>
              <p className="text-xs text-gray-400">Click "+ Add Farm" to add your first farm</p>
            </div>
          )}

          {/* Farm cards from backend */}
          {!loading && farms.map(farm => (
            <div
              key={farm.id}
              onClick={() => setSelected(selected?.id === farm.id ? null : farm)}
              className={`bg-white rounded-xl p-4 border cursor-pointer transition-all
                ${selected?.id === farm.id
                  ? 'border-green-400 shadow-sm'
                  : 'border-gray-100 hover:border-green-200'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-sm ${getStatusColor(farm.status)}`} />
                  <span className="text-sm font-medium text-gray-800">{farm.name}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full
                  ${farm.status === 'Active'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-orange-50 text-orange-600'}`}>
                  {farm.status}
                </span>
              </div>

              <div className="flex items-center gap-4 mt-2">
                <span className="text-xs text-gray-400">{farm.area}</span>
                <span className="text-xs text-gray-400">{farm.region || farm.location || farm.city || '—'}</span>
                <span className="text-xs text-gray-400">
                  🌱 {farm.current_crop || 'None'}
                </span>
              </div>

            </div>
          ))}

        </div>

        {/* Farm Detail Panel */}
        <div className="col-span-3">
          {selected ? (
            <div className="bg-white rounded-xl p-5 border border-gray-100 sticky top-6">

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-sm ${getStatusColor(selected.status)}`} />
                  <h3 className="text-sm font-medium text-gray-800">{selected.name}</h3>
                </div>
                <button
                  onClick={() => handleDelete(selected.id)}
                  className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                >
                  Delete Farm
                </button>
              </div>

              {/* Crop info */}
              <div className="bg-green-50 rounded-xl p-4 mb-4 flex items-center gap-3">
                <span className="text-4xl">🌱</span>
                <div>
                  <div className="text-sm font-medium text-green-800">
                    {selected.current_crop || 'No crop planted'}
                  </div>
                  <div className="text-xs text-green-600">
                    {selected.planted_date
                      ? `Planted: ${selected.planted_date} · Harvest: ${selected.harvest_date}`
                      : 'planting data available'}
                  </div>
                </div>
              </div>

              {/* Farm info */}
              <h4 className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">
                Farm Info
              </h4>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'Area',   value: selected.area           },
                 { label: 'Region', value: selected.region || selected.location || selected.city || '—' },
                  { label: 'Status', value: selected.status         },
                ].map(item => (
                  <div key={item.label}
                    className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                    <span className="text-xs text-gray-400">{item.label}</span>
                    <span className="text-xs font-medium text-gray-700">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-10 border border-gray-100 text-center">
              <div className="text-4xl mb-3">🌾</div>
              <p className="text-sm text-gray-400">
                Click any farm on the left to see full details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}