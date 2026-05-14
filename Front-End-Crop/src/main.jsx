import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'   
// ✅ Clear only when tab/browser closes
window.addEventListener('beforeunload', () => {
  sessionStorage.removeItem('token')
  sessionStorage.removeItem('user')
})
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)