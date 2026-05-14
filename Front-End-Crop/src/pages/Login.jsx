import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleLogin = async () => {
    if (!form.username || !form.password) {
      setError('Please enter username and password')
      return
    }
    try {
      setLoading(true)
      setError(null)

      const res  = await fetch('http://localhost:5000/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error)
        return
      }

      // Save token and user to localStorage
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🌾</div>
          <h1 className="text-2xl font-semibold text-green-800">Agri Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Smart farming for better yields</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">

          {/* Error */}
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-100">
              ⚠️ {error}
            </div>
          )}

          {/* Username */}
          <div className="mb-4">
            <label className="text-xs text-gray-400 mb-1 block">Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Enter your username"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="text-xs text-gray-400 mb-1 block">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>

          {/* Login Button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-green-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors disabled:opacity-50"
          >
            {loading ? '🔄 Logging in...' : 'Login →'}
          </button>

          {/* Signup Link */}
          <p className="text-center text-xs text-gray-400 mt-4">
            Don't have an account?{' '}
            <Link to="/signup" className="text-green-700 font-medium hover:underline">
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}