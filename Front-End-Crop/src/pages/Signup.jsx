import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

const REGIONS = [
  'Faisalabad', 'Lahore', 'Multan', 'Gujranwala',
  'Bahawalpur', 'Sahiwal', 'Okara', 'Sheikhupura',
  'Hafizabad', 'Rahim Yar Khan'
]

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({
    fullName: '', email: '', phone: '',
    region: 'Faisalabad', username: '', password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSignup = async () => {
    if (!form.fullName || !form.email || !form.phone ||
        !form.region   || !form.username || !form.password) {
      setError('All fields are required')
      return
    }
    try {
      setLoading(true)
      setError(null)

      const res  = await fetch('http://localhost:5000/api/auth/signup', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error)
        return
      }

      // Save token and user
     sessionStorage.setItem('token', data.token)
sessionStorage.setItem('user',  JSON.stringify(data.user))
      // Redirect to dashboard
      navigate('/dashboard')

    } catch (err) {
      setError('Something went wrong — please try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🌾</div>
          <h1 className="text-2xl font-semibold text-green-800">Agri Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Create your farming account</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
          <h2 className="text-lg font-medium text-gray-800 mb-6">Create Account</h2>

          {/* Error */}
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-100">
              ⚠️ {error}
            </div>
          )}

          <div className="flex flex-col gap-4">

            {/* Full Name */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Full Name *</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="e.g. Muhammad Jahanzaib"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Email *</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="e.g. jahanzaib@gmail.com"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Phone *</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. 03001234567"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              />
            </div>

            {/* Region */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Region *</label>
              <select
                name="region"
                value={form.region}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              >
                {REGIONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Username */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Username *</label>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="e.g. jahanzaib123"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Password *</label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              />
            </div>

          </div>

          {/* Signup Button */}
          <button
            onClick={handleSignup}
            disabled={loading}
            className="w-full bg-green-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors disabled:opacity-50 mt-6"
          >
            {loading ? '🔄 Creating account...' : 'Create Account →'}
          </button>

          {/* Login Link */}
          <p className="text-center text-xs text-gray-400 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-green-700 font-medium hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}