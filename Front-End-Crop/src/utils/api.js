import { getToken, logout } from './auth'



export const apiFetch = async (url, options = {}) => {
  const token = getToken()
console.log('Token being sent:', token) 
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  // If token expired — logout
  if (res.status === 401) {
    logout()
    window.location.href = '/login'
    return
  }

  return res
}