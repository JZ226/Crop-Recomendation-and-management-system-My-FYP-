// Save token
export const saveAuth = (token, user) => {
  sessionStorage.setItem('token', token)
  sessionStorage.setItem('user',  JSON.stringify(user))
}

// Get token
export const getToken = () => sessionStorage.getItem('token')

// Get user
export const getUser = () => {
  const user = sessionStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

// Check if logged in
export const isLoggedIn = () => !!sessionStorage.getItem('token')

// Logout
export const logout = () => {
  sessionStorage.removeItem('token')
  sessionStorage.removeItem('user')
}