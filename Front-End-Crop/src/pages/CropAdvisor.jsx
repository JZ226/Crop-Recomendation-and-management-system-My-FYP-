import { useState, useEffect } from 'react'
import { apiFetch } from '../utils/api'

const regions    = ['All Regions','Faisalabad','Lahore','Multan','Gujranwala','Bahawalpur','Sahiwal','Okara','Sheikhupura','Hafizabad','Rahim Yar Khan']
const seasons    = ['All Seasons', 'Rabi', 'Kharif', 'Year-round']
const waterLevels = ['Any Water Need', 'Low', 'Medium', 'High']

export default function CropAdvisor() {
  const [region,   setRegion]   = useState('All Regions')
  const [season,   setSeason]   = useState('All Seasons')
  const [water,    setWater]    = useState('Any Water Need')
  const [selected, setSelected] = useState(null)
  const [crops,    setCrops]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const fetchCrops = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({ region, season, water })
      const res    = await fetch(`http://localhost:5000/api/crop-advisor?${params}`)
      if (!res.ok) throw new Error('Failed to fetch crops')

      const data = await res.json()
      setCrops(data.crops)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Fetch whenever filters change
  useEffect(() => {
    fetchCrops()
  }, [region, season, water])

  return (
    <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto">

      {/* Header */}
      <div>
        <h1 className="text-lg font-medium text-gray-800">Crop Advisor</h1>
        <p className="text-sm text-gray-400">
          Filter by region and season to find the best crops for your farm
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <h3 className="text-sm font-medium text-gray-800 mb-4">Filter Crops</h3>
        <div className="grid grid-cols-3 gap-4">

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Your Region</label>
            <select value={region} onChange={e => setRegion(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500">
              {regions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Season</label>
            <select value={season} onChange={e => setSeason(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500">
              {seasons.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Water Requirement</label>
            <select value={water} onChange={e => setWater(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500">
              {waterLevels.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>

        </div>
        <p className="text-xs text-gray-400 mt-3">
          Showing <span className="text-green-700 font-medium">{crops.length}</span> crops
          {region !== 'All Regions'    && ` in ${region}`}
          {season !== 'All Seasons'    && ` · ${season} season`}
          {water  !== 'Any Water Need' && ` · ${water} water`}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">
          ⚠️ {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/2 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-2 bg-gray-100 rounded w-full" />
            </div>
          ))}
        </div>
      )}

      {/* Crop Grid */}
      {!loading && (
        <div className="grid grid-cols-2 gap-4">
          {crops.length === 0 ? (
            <div className="col-span-2 bg-white rounded-xl p-10 border border-gray-100 text-center">
              <div className="text-3xl mb-2">🔍</div>
              <p className="text-sm text-gray-400">
                No crops found for selected filters. Try changing region or season.
              </p>
            </div>
          ) : (
            crops.map(crop => (
              <div
                key={crop.name}
                onClick={() => setSelected(selected?.name === crop.name ? null : crop)}
                className="bg-white rounded-xl p-5 border border-gray-100 cursor-pointer hover:border-green-300 hover:shadow-sm transition-all"
              >
                {/* Crop Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{crop.icon}</span>
                    <div>
                      <div className="text-sm font-medium text-gray-800">{crop.name}</div>
                      <div className="text-xs text-gray-400">{crop.season} season</div>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">
                    {crop.score}% match
                  </span>
                </div>

                {/* Score bar */}
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-green-600 rounded-full"
                    style={{ width: `${crop.score}%` }} />
                </div>

                {/* Quick info */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { label: 'Duration', value: crop.duration },
                    { label: 'Water',    value: crop.water    },
                    { label: 'Yield',    value: crop.yield    },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-50 rounded-lg p-2 text-center">
                      <div className="text-xs text-gray-400">{item.label}</div>
                      <div className="text-xs font-medium text-gray-700">{item.value}</div>
                    </div>
                  ))}
                </div>

                {/* Expanded detail */}
                {selected?.name === crop.name && (
                  <div className="border-t border-gray-100 pt-3 mt-1 flex flex-col gap-2">

                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Fertilizer</span>
                      <span className="text-gray-700 font-medium">{crop.fertilizer}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">pH Range</span>
                      <span className="text-gray-700 font-medium">
                        {crop.phRange[0]} – {crop.phRange[1]}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Best Sowing</span>
                      <span className="text-gray-700 font-medium">{crop.bestMonths}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Harvest</span>
                      <span className="text-gray-700 font-medium">{crop.harvestMonth}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Best Regions</span>
                      <span className="text-gray-700 font-medium text-right">
                        {crop.regions.slice(0, 3).join(', ')}
                      </span>
                    </div>

                    {/* Care tips */}
                    <div className="bg-green-50 rounded-lg p-3 mt-1">
                      <p className="text-xs font-medium text-green-800 mb-2">
                        🌱 Care Instructions:
                      </p>
                      {crop.care.map((c, i) => (
                        <p key={i} className="text-xs text-green-700 mb-1">
                          • {c}
                        </p>
                      ))}
                    </div>

                    <div className="bg-yellow-50 rounded-lg p-3">
                      <p className="text-xs text-yellow-800">💡 {crop.tip}</p>
                    </div>
                  </div>
                )}

                <p className="text-xs text-gray-300 mt-2 text-center">
                  {selected?.name === crop.name ? '▲ Click to collapse' : '▼ Click for details'}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}