import { useNavigate } from 'react-router-dom'
import { useAlerts }   from '../context/Alertcontext'
 
export default function AlertsPanel({ onClose }) {
  const { alerts, dismissAlert, dismissAll } = useAlerts()
  const navigate = useNavigate()
 
  const handleClick = (alert) => {
    dismissAlert(alert.id)
    onClose()
    // Navigate to the right page
    // If news alert, also pass tab info via state
    navigate(alert.path, { state: { tab: alert.tab || null } })
  }
 
  return (
    <div className="absolute top-14 right-0 z-50 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
 
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-800">Alerts</span>
          {alerts.length > 0 && (
            <span className="text-1xl px-4.5 py-0.5">
              {alerts.length}
            </span>
          )}
        </div>
        {alerts.length > 0 && (
          <button
            onClick={dismissAll}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Clear all
          </button>
        )}
      </div>
 
      {/* Alert list */}
      {alerts.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <div className="text-3xl mb-2">✅</div>
          <p className="text-sm text-gray-400">No alerts right now</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-50 max-h-80 overflow-y-auto">
          {alerts.map(alert => (
            <button
              key={alert.id}
              onClick={() => handleClick(alert)}
              className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left w-full"
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{alert.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-700 leading-relaxed">{alert.title}</p>
                <p className="text-xs text-green-600 mt-1">
                  {alert.type === 'weather' ? 'View Weather →' : 'View News →'}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}