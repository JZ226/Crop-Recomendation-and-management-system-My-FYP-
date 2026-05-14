export default function MetricCard({ label, value, change , onClick }) {
  return (
    <div onClick={onClick} className="bg-white rounded-xl p-4 border border-gray-100 cursor-pointer">
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className="text-2xl font-medium text-gray-800">{value}</div>
      <div className="text-xs text-primary mt-1">{change}</div>
    </div>
  )
}