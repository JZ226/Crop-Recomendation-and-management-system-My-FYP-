import { useState, useCallback } from 'react'

const CROP_ICONS = {
  'Wheat':       '🌾',
  'Maize':       '🌽',
  'Rice':        '🌾',
  'Cotton':      '🌿',
  'Sugarcane':   '🎋',
  'Paddy':       '🌾',
  'Barley':      '🌿',
  'Millets':     '🌾',
  'Pulses':      '🫘',
  'Ground Nuts': '🥜',
  'Oil seeds':   '🌻',
  'Tobacco':     '🍃',
}

const SEASON_MAP = {
  'Wheat':       'Rabi',
  'Maize':       'Kharif',
  'Rice':        'Kharif',
  'Cotton':      'Kharif',
  'Sugarcane':   'Year-round',
  'Paddy':       'Kharif',
  'Barley':      'Rabi',
  'Millets':     'Kharif',
  'Pulses':      'Rabi',
  'Ground Nuts': 'Kharif',
  'Oil seeds':   'Rabi',
  'Tobacco':     'Rabi',
}

function getPhInfo(ph) {
  if (ph < 5.5) return { label: 'Acidic',   color: 'text-red-600'    }
  if (ph > 7.5) return { label: 'Alkaline', color: 'text-orange-600' }
  return              { label: 'Optimal',  color: 'text-green-600'   }
}

export default function PhAnalyzer({ initialData }) {
  const [ph,           setPh]           = useState(initialData?.ph || 6.8)
  const [nitrogen,     setNitrogen]     = useState(initialData?.nitrogen || 90)
  const [phosphorus,   setPhosphorus]   = useState(initialData?.phosphorus || 42)
  const [potassium,    setPotassium]    = useState(initialData?.potassium || 205)
  const [crops,        setCrops]        = useState([])
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState(null)
  const [hasSearched,  setHasSearched]  = useState(false)

  const phInfo = getPhInfo(ph)
  
 const fetchRecommendations = useCallback(async () => {
    const token = sessionStorage.getItem('token')
    try {
      setLoading(true)
      setError(null)
 
      // Step 1 — Get AI crop recommendations
      const res = await fetch('http://localhost:5000/api/recommend', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ph,
          nitrogen,
          phosphorus,
          potassium,
          farmName: 'Dashboard',
        }),
      })

      if (!res.ok) throw new Error('Failed to get recommendations')

      const data = await res.json()
      console.log('status:', res.status)
console.log('response:', data)

      if (data.success) {
        setCrops(data.recommendations)
        setHasSearched(true)
      } else {
        throw new Error(data.error || 'Unknown error')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [ph, nitrogen, phosphorus, potassium])

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100">
      <h3 className="text-sm font-medium text-gray-800 mb-4">pH Analyzer</h3>

      {/* pH Slider */}
      <div className="flex items-center gap-3 mb-2">
        <input
          type="range" min="0" max="14" step="0.1"
          value={ph}
          onChange={e => setPh(parseFloat(e.target.value))}
          className="flex-1 accent-green-600"
        />
        <span className={`text-sm font-medium min-w-[36px] ${phInfo.color}`}>
          {ph.toFixed(1)}
        </span>
      </div>

      <p className={`text-xs font-medium mb-4 ${phInfo.color}`}>
        pH {ph.toFixed(1)} — {phInfo.label}
      </p>

      {/* N, P, K Inputs */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Nitrogen (N)',   value: nitrogen,   setValue: setNitrogen,   placeholder: '90'  },
          { label: 'Phosphorus (P)', value: phosphorus, setValue: setPhosphorus, placeholder: '42'  },
          { label: 'Potassium (K)',  value: potassium,  setValue: setPotassium,  placeholder: '205' },
        ].map(item => (
          <div key={item.label}>
            <label className="text-xs text-gray-400 mb-1 block">{item.label}</label>
            <input
              type="number"
              value={item.value}
              onChange={e => item.setValue(parseFloat(e.target.value) || 0)}
              placeholder={item.placeholder}
              className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-green-500"
            />
          </div>
        ))}
      </div>

      {/* Analyze Button */}
      <button
        onClick={fetchRecommendations}
        disabled={loading}
        className="w-full bg-green-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors disabled:opacity-50 mb-4"
      >
        {loading ? '🔄 Analyzing...' : '🌱 Get Crop Recommendations'}
      </button>

      {/* Error */}
      {error && (
        <div className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-3">
          ⚠️ {error}
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty state — before first search */}
      {!loading && !hasSearched && (
        <div className="text-center py-4">
          <div className="text-3xl mb-2">🌾</div>
          <p className="text-xs text-gray-400">
            Enter pH and NPK values then click Analyze
          </p>
        </div>
      )}

      {/* Results — from backend */}
      {!loading && hasSearched && crops.length > 0 && (
        <div className="flex flex-col gap-2">
          {crops.map((crop, i) => (
            <div key={i}
              className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-lg">
                  {CROP_ICONS[crop.crop] || '🌱'}
                </span>
                <div>
                  <div className="text-xs font-medium text-gray-800">{crop.crop}</div>
                  <div className="text-xs text-gray-400">
                    {SEASON_MAP[crop.crop] || 'Seasonal'} · {crop.ph_note}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{ width: `${crop.confidence}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-green-600">
                  {crop.confidence}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No results */}
      {!loading && hasSearched && crops.length === 0 && (
        <div className="text-center py-4">
          <div className="text-3xl mb-2">❌</div>
          <p className="text-xs text-gray-400">No crops found for these values</p>
        </div>
      )}
    </div>
  )
}