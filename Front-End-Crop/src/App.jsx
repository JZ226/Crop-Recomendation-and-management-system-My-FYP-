import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar        from './Component/Slidebar'
import Dashboard      from './pages/Dashboard'
import SoilAnalyzer   from './pages/SoilAnalyzer'
import CropAdvisor    from './pages/CropAdvisor'
import MyFarms        from './pages/MyFarm'
import Analytics      from './pages/Analytics'
import Weather        from './pages/Weather'
import Login          from './pages/Login'
import Signup         from './pages/Signup'
import ProtectedRoute from './utils/ProtectedRoute'
import { AlertsProvider } from './context/Alertcontext'

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <Routes>
          <Route path="/dashboard"          element={<Dashboard    />} />
          <Route path="/soil"      element={<SoilAnalyzer />} />
          <Route path="/crops"     element={<CropAdvisor  />} />
          <Route path="/farms"     element={<MyFarms      />} />
          <Route path="/analytics" element={<Analytics    />} />
          <Route path="/weather"   element={<Weather      />} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <AlertsProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"  element={<Login  />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes */}
          <Route path="/*" element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </AlertsProvider>
  )
}