import { useState } from 'react'
import { apiFetch } from '../utils/api'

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

const SOIL_TYPES = ['Sandy', 'Loamy', 'Black', 'Red', 'Clayey']

const SOIL_INFO = {
  Sandy:  { desc: 'Low water retention, good drainage',     color: '#f5d78e' },
  Loamy:  { desc: 'Best for most crops, balanced nutrients', color: '#8B6914' },
  Black:  { desc: 'High moisture retention, rich minerals',  color: '#2c2c2c' },
  Red:    { desc: 'Iron rich, good for drought crops',       color: '#c0392b' },
  Clayey: { desc: 'High nutrients, poor drainage',           color: '#7f8c8d' },
}

export default function SoilAnalyzer() {
  const [soilType,     setSoilType]     = useState('Loamy')
  const [temperature,  setTemperature]  = useState(28)
  const [humidity,     setHumidity]     = useState(55)
  const [moisture,     setMoisture]     = useState(45)
  const [results,      setResults]      = useState([])
  const [analyzed,     setAnalyzed]     = useState(false)
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState(null)

  const handleAnalyze = async () => {
    try {
      setLoading(true)
      setError(null)

     const res = await apiFetch('http://localhost:5000/api/soil-advisor', {
  method: 'POST',
  body:   JSON.stringify({ soilType, temperature, humidity, moisture },),
})

      if (!res.ok) throw new Error('Failed to get recommendations')

      const data = await res.json()

      if (data.success) {
        setResults(data.recommendations)
        setAnalyzed(true)
      } else {
        throw new Error(data.error || 'Unknown error')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto bg-gray-50">

      {/* Header */}
      <div>
        <h1 className="text-lg font-medium text-gray-800">Soil Advisor</h1>
        <p className="text-sm text-gray-400">
          Select your soil type and conditions to get AI crop recommendations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Left — Input Form */}
        <div className="flex flex-col gap-4">

          {/* Soil Type Selector */}
          <div className="bg-white rounded-xl p-5 border border-gray-100">
            <h3 className="text-sm font-medium text-gray-800 mb-3">
              Select Soil Type
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {SOIL_TYPES.map(type => (
                <button
                  key={type}
                  onClick={() => setSoilType(type)}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all ${
                    soilType === type
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-100 hover:border-green-200'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: SOIL_INFO[type].color }}
                  />
                  <span className="text-xs font-medium text-gray-700">{type}</span>
                </button>
              ))}
            </div>
            {/* Soil info */}
            <div className="mt-3 px-3 py-2 rounded-lg bg-green-50 text-xs text-green-700">
              <span className="font-medium">{soilType}:</span> {SOIL_INFO[soilType].desc}
            </div>
          </div>

          {/* Environmental Conditions */}
          <div className="bg-white rounded-xl p-5 border border-gray-100">
            <h3 className="text-sm font-medium text-gray-800 mb-4">
              Environmental Conditions
            </h3>

            <div className="flex flex-col gap-4">

              {/* Temperature */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-gray-400">🌡️ Temperature</label>
                  <span className="text-xs font-medium text-gray-700">{temperature}°C</span>
                </div>
                <input
                  type="range" min="15" max="45" step="1"
                  value={temperature}
                  onChange={e => setTemperature(Number(e.target.value))}
                  className="w-full accent-green-600"
                />
                <div className="flex justify-between text-xs text-gray-300 mt-0.5">
                  <span>15°C</span><span>45°C</span>
                </div>
              </div>

              {/* Humidity */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-gray-400">💧 Humidity</label>
                  <span className="text-xs font-medium text-gray-700">{humidity}%</span>
                </div>
                <input
                  type="range" min="20" max="100" step="1"
                  value={humidity}
                  onChange={e => setHumidity(Number(e.target.value))}
                  className="w-full accent-green-600"
                />
                <div className="flex justify-between text-xs text-gray-300 mt-0.5">
                  <span>20%</span><span>100%</span>
                </div>
              </div>

              {/* Moisture */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-gray-400">🌿 Moisture</label>
                  <span className="text-xs font-medium text-gray-700">{moisture}%</span>
                </div>
                <input
                  type="range" min="10" max="100" step="1"
                  value={moisture}
                  onChange={e => setMoisture(Number(e.target.value))}
                  className="w-full accent-green-600"
                />
                <div className="flex justify-between text-xs text-gray-300 mt-0.5">
                  <span>10%</span><span>100%</span>
                </div>
              </div>

            </div>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full bg-green-700 text-white py-3 rounded-xl text-sm font-medium hover:bg-green-800 transition-colors disabled:opacity-50"
          >
            {loading ? '🔄 Analyzing with AI...' : '🌱 Get AI Recommendations'}
          </button>

          {/* Error */}
          {error && (
            <div className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">
              ⚠️ {error}
            </div>
          )}

        </div>

        {/* Right — Results */}
        <div className="flex flex-col gap-4">

          {/* Before analyze */}
          {!analyzed && !loading && (
            <div className="bg-white rounded-xl p-10 border border-gray-100 flex-1 flex flex-col items-center justify-center text-center">
              <div className="text-5xl mb-4">🌾</div>
              <p className="text-sm font-medium text-gray-700 mb-1">
                No analysis yet
              </p>
              <p className="text-xs text-gray-400">
                Select your soil type and conditions on the left then click Analyze
              </p>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="flex flex-col gap-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-gray-200" />
                    <div className="flex-1">
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                      <div className="h-2 bg-gray-200 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          {analyzed && !loading && (
            <div className="bg-white rounded-xl p-5 border border-gray-100">

              {/* Result header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-800">
                  AI Recommendations
                </h3>
                <span className="text-xs px-2 py-1 rounded-full bg-green-50 text-green-700">
                  {soilType} Soil
                </span>
              </div>

              {/* Conditions summary */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { label: 'Temp',     value: `${temperature}°C` },
                  { label: 'Humidity', value: `${humidity}%`     },
                  { label: 'Moisture', value: `${moisture}%`     },
                ].map(item => (
                  <div key={item.label}
                    className="bg-gray-50 rounded-lg p-2 text-center">
                    <div className="text-xs text-gray-400">{item.label}</div>
                    <div className="text-sm font-medium text-gray-800">{item.value}</div>
                  </div>
                ))}
              </div>

              {/* Crop results */}
              {results.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">
                  No crops matched. Try different conditions.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {results.map((crop, i) => (
                    <div key={i}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        i === 0
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-transparent'
                      }`}>
                      <div className="flex items-center gap-3">
                        {i === 0 && (
                          <span className="text-xs bg-green-600 text-white px-1.5 py-0.5 rounded font-medium">
                            Best
                          </span>
                        )}
                        <span className="text-2xl">
                          {CROP_ICONS[crop.crop] || '🌱'}
                        </span>
                        <div>
                          <div className="text-sm font-medium text-gray-800">
                            {crop.crop}
                          </div>
                          <div className="text-xs text-gray-400">
                            {SEASON_MAP[crop.crop] || 'Seasonal'} · {crop.soil_note}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-600 rounded-full"
                            style={{ width: `${crop.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-green-700">
                          {crop.confidence}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Re-analyze button */}
              <button
                onClick={() => { setAnalyzed(false); setResults([]) }}
                className="mt-4 w-full border border-green-200 text-green-700 py-2 rounded-lg text-xs font-medium hover:bg-green-50 transition-colors"
              >
                ↺ Reset & Analyze Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}