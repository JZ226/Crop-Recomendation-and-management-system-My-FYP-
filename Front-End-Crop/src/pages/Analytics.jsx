import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'

// ── Line Chart ────────────────────────────────────────────────
function LineChart({ data, valueKey, color = '#15803d' }) {
  if (!data || data.length === 0) return (
    <div className="text-center text-gray-400 text-sm py-8">No data yet</div>
  )

  const values = data.map(d => parseFloat(d[valueKey]) || 0)
  const max    = Math.max(...values, 1)
  const W = 400, H = 120, padX = 30, padY = 10

  const points = values.map((v, i) => {
    const x = padX + (i / (values.length - 1 || 1)) * (W - padX * 2)
    const y = padY + (1 - v / max) * (H - padY * 2)
    return `${x},${y}`
  })

  const areaPoints = [
    `${padX},${H - padY}`,
    ...points,
    `${padX + (W - padX * 2)},${H - padY}`
  ].join(' ')

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 120 }}>
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
          <line key={i}
            x1={padX} y1={padY + t * (H - padY * 2)}
            x2={W - padX} y2={padY + t * (H - padY * 2)}
            stroke="#f3f4f6" strokeWidth="1"
          />
        ))}
        <polygon points={areaPoints} fill={color} fillOpacity="0.08" />
        <polyline
          points={points.join(' ')}
          fill="none" stroke={color} strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
        />
        {points.map((pt, i) => {
          const [x, y] = pt.split(',')
          return <circle key={i} cx={x} cy={y} r="4" fill="white" stroke={color} strokeWidth="2" />
        })}
        {data.map((d, i) => {
          const x = padX + (i / (values.length - 1 || 1)) * (W - padX * 2)
          return (
            <text key={i} x={x} y={H} textAnchor="middle" fontSize="9" fill="#9ca3af">
              {d.month?.split(' ')[0]}
            </text>
          )
        })}
      </svg>
      <div className="flex justify-between px-6 mt-1">
        {data.map((d, i) => (
          <span key={i} className="text-xs font-medium text-gray-600">
            {parseFloat(d[valueKey] || 0).toFixed(0)}
          </span>
        ))}
      </div>
    </div>
  )
}

// ── News Card ─────────────────────────────────────────────────
function NewsCard({ article }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-green-200 hover:bg-green-50 transition-all group"
    >
      {article.urlToImage ? (
        <img
          src={article.urlToImage}
          alt=""
          className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-gray-100"
          onError={e => { e.target.style.display = 'none' }}
        />
      ) : (
        <div className="w-16 h-16 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
          <span className="text-2xl">🌾</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-800 line-clamp-2 group-hover:text-green-800 transition-colors">
          {article.title}
        </p>
        <p className="text-xs text-gray-400 mt-1 line-clamp-1">{article.description}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-green-600">{article.source?.name}</span>
          <span className="text-gray-300">·</span>
          <span className="text-xs text-gray-400">
            {new Date(article.publishedAt).toLocaleDateString('en-PK', {
              day: 'numeric', month: 'short'
            })}
          </span>
        </div>
      </div>
    </a>
  )
}

// ── Main Analytics Component ──────────────────────────────────
export default function Analytics() {
  const [growth,     setGrowth]     = useState([])
  const [news,       setNews]       = useState([])
  const [loadGrowth, setLoadGrowth] = useState(true)
  const [loadNews,   setLoadNews]   = useState(true)
  const [errorG,     setErrorG]     = useState(null)
  const [errorN,     setErrorN]     = useState(null)
  const [newsTab,    setNewsTab]    = useState('farming')

  // ── Fetch growth stats ──────────────────────────────────────
  useEffect(() => {
    const fetchGrowth = async () => {
      try {
        setLoadGrowth(true)
        const token = sessionStorage.getItem('token')  // ← add
        const res = await fetch(`${API}/farms/stats/growth`, {
        headers: { 'Authorization': `Bearer ${token}` }  // ← add
      })
        if (!res.ok) throw new Error('Failed to fetch growth data')
        const data = await res.json()
        setGrowth(data)
      } catch (err) {
        setErrorG(err.message)
      } finally {
        setLoadGrowth(false)
      }
    }
    fetchGrowth()
  }, [])

  // ── Fetch news ──────────────────────────────────────────────
  const fetchNews = async (topic) => {
    try {
      setLoadNews(true)
      setErrorN(null)
       const token = sessionStorage.getItem('token')  // ← add
     const res = await fetch(`${API}/news/${topic}`, {
      headers: { 'Authorization': `Bearer ${token}` }  // ← add
    })
     if (!res.ok) throw new Error('Failed to fetch news')
      const data = await res.json()
      setNews(data)
    } catch (err) {
      setErrorN(err.message)
    } finally {
      setLoadNews(false)
    }
  }

  useEffect(() => { fetchNews(newsTab) }, [newsTab])

  const totalFarmsAdded = growth.reduce((s, g) => s + parseInt(g.farms_added  || 0), 0)
  const totalAcresAdded = growth.reduce((s, g) => s + parseFloat(g.acres_added || 0), 0)
  const latestMonth     = growth[growth.length - 1]

  return (
    <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto">

      {/* Header */}
      <div>
        <h1 className="text-lg font-medium text-gray-800">Analytics</h1>
        <p className="text-sm text-gray-400">Farm growth trends & live agriculture news</p>
      </div>

      {/* Growth Error */}
      {errorG && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-100">
          ⚠️ {errorG}
          <button onClick={() => setErrorG(null)} className="ml-3 underline text-xs">dismiss</button>
        </div>
      )}

      {/* ── Trend Charts ── */}
      <div className="grid grid-cols-2 gap-4">

        {/* Farm Growth */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-medium text-gray-800">Farm Growth Over Time</h3>
            <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
              {totalFarmsAdded} total
            </span>
          </div>
          <p className="text-xs text-gray-400 mb-4">Farms added per month</p>
          {loadGrowth
            ? <div className="h-32 bg-gray-50 rounded-lg animate-pulse" />
            : <LineChart data={growth} valueKey="farms_added" color="#15803d" />
          }
          {!loadGrowth && latestMonth && (
            <div className="mt-3 bg-green-50 rounded-lg px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-green-600">This month</span>
              <span className="text-xs font-semibold text-green-800">
                +{latestMonth.farms_added} farm{latestMonth.farms_added > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>

        {/* Acres Growth */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-medium text-gray-800">Acres Growth Over Time</h3>
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
              {totalAcresAdded.toFixed(1)} acres
            </span>
          </div>
          <p className="text-xs text-gray-400 mb-4">Total acres added per month</p>
          {loadGrowth
            ? <div className="h-32 bg-gray-50 rounded-lg animate-pulse" />
            : <LineChart data={growth} valueKey="acres_added" color="#2563eb" />
          }
          {!loadGrowth && latestMonth && (
            <div className="mt-3 bg-blue-50 rounded-lg px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-blue-600">This month</span>
              <span className="text-xs font-semibold text-blue-800">
                +{parseFloat(latestMonth.acres_added || 0).toFixed(1)} acres
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Live Farming News ── */}
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium text-gray-800">🌾 Live Agriculture News</h3>
            <p className="text-xs text-gray-400">Latest updates for farmers in Pakistan</p>
          </div>
          <button
            onClick={() => fetchNews(newsTab)}
            className="text-xs text-green-600 hover:text-green-800 border border-green-200 px-3 py-1 rounded-lg hover:bg-green-50 transition-colors"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {[
            { key: 'farming', label: '🌱 Farming' },
            { key: 'crops',   label: '🌾 Crops'   },
            { key: 'weather', label: '🌤️ Weather'  },
            { key: 'market',  label: '💰 Market'   },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setNewsTab(tab.key)}
              className={`text-sm px-5 py-2.5 rounded-lg transition-colors
                ${newsTab === tab.key
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* News error */}
        {errorN && (
          <div className="bg-orange-50 text-orange-600 text-xs px-3 py-2 rounded-lg mb-3">
            ⚠️ {errorN} — try refreshing or check your API key
          </div>
        )}

        {/* News grid */}
        {loadNews ? (
          <div className="grid grid-cols-2 gap-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="flex gap-3 p-3 rounded-xl border border-gray-100 animate-pulse">
                <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-3 bg-gray-100 rounded w-full mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
                  <div className="h-2 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {news.length === 0
              ? <div className="col-span-2 text-center text-gray-400 text-sm py-8">No news found</div>
              : news.map((article, i) => <NewsCard key={i} article={article} />)
            }
          </div>
        )}
      </div>

    </div>
  )
}