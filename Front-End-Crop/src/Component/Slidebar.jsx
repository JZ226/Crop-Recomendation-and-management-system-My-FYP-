import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { logout, getUser } from '../utils/auth'

const mainNav = [
 { label: 'Dashboard', path: '/dashboard' },
  { label: 'Soil Analyzer', path: '/soil'      },
  { label: 'Crop Advisor',  path: '/crops'     },
  { label: 'My Farms',      path: '/farms'     },
]

const reportsNav = [
  { label: 'Analytics', path: '/analytics' },
  { label: 'Weather',   path: '/weather'   },
]

function Hamburger({ open, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-9 h-9 flex flex-col items-center justify-center gap-[5px]
        bg-white/[0.06] border border-white/10 rounded-lg transition-colors
        hover:bg-white/10 flex-shrink-0"
      aria-label="Toggle menu"
    >
      <span className={`block w-4 h-[1.5px] bg-[#7aaa82] rounded transition-all duration-250 origin-center
        ${open ? 'translate-y-[6.5px] rotate-45' : ''}`} />
      <span className={`block w-4 h-[1.5px] bg-[#7aaa82] rounded transition-all duration-250
        ${open ? 'opacity-0 scale-x-0' : ''}`} />
      <span className={`block w-4 h-[1.5px] bg-[#7aaa82] rounded transition-all duration-250 origin-center
        ${open ? '-translate-y-[6.5px] -rotate-45' : ''}`} />
    </button>
  )
}

function SidebarContent({ pathname, onNavClick, user, onLogout }) {
  const NavLink = ({ item }) => (
    <Link
      to={item.path}
      onClick={onNavClick}
      className="no-underline"
    >
      <div className={`relative flex items-center px-5 py-2.5 text-sm border-l-2 transition-all
        ${pathname === item.path
          ? 'text-[#a5d6a7] bg-[rgba(78,160,90,0.12)] border-[#4ea05a] font-medium'
          : 'text-[#7aaa82] border-transparent hover:text-[#c8e6cb] hover:bg-white/[0.04] hover:border-[rgba(100,180,110,0.3)]'
        }`}>
        {item.label}
        {pathname === item.path && (
          <span className="absolute right-4 w-[5px] h-[5px] rounded-full bg-[#4ea05a]" />
        )}
      </div>
    </Link>
  )

  return (
    <>
      {/* Logo */}
      <div className="flex items-center gap-[10px] px-5 pt-32 pb-7 border-b border-white/[0.07]">
        <div className="w-[34px] h-[34px] bg-[#2e6b35] rounded-[9px] flex items-center justify-center text-base shadow-[0_2px_8px_rgba(0,0,0,0.3)] flex-shrink-0">
          🌱
        </div>
        <div>
          <div className="text-[13.5px] font-semibold text-[#e8f2e9]">CropAdvisor</div>
          <div className="text-[10.5px] text-[#5a7d5f] mt-px">AI Farm Management</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 pt-24 overflow-y-auto flex flex-col gap-12">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] text-[#3d6343] px-5 mb-3 uppercase tracking-[0.12em] font-semibold font-mono">
            Main
          </p>
          {mainNav.map(item => <NavLink key={item.path} item={item} />)}
        </div>

        <div className="h-px bg-white/[0.05] mx-5" />

        <div className="flex flex-col gap-1">
          <p className="text-[11px] text-[#3d6343] px-5 mb-3 uppercase tracking-[0.12em] font-semibold font-mono">
            Reports
          </p>
          {reportsNav.map(item => <NavLink key={item.path} item={item} />)}
        </div>
      </nav>

      {/* User + Logout */}
      <div className="px-5 py-5 border-t border-white/[0.07]">
        <div className="flex items-center gap-[10px] mb-3">
          <div className="w-8 h-8 rounded-full bg-[#2e6b35] border border-[rgba(100,180,110,0.2)] flex items-center justify-center text-[11px] font-semibold text-[#a5d6a7] flex-shrink-0">
            {user?.fullName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <div className="text-xs font-medium text-[#c8e6cb]">
              {user?.fullName || user?.username || 'User'}
            </div>
            <div className="text-[10.5px] text-[#4d7a52] mt-px">
              {user?.region || 'Farm Manager'}
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full text-xs py-1.5 rounded-lg text-red-400 border border-red-900/30 hover:bg-red-900/20 transition-colors"
        >
          Logout
        </button>
      </div>
    </>
  )
}

export default function Sidebar() {
  const { pathname } = useLocation()
  const navigate     = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const user = getUser()

  const close  = () => setIsOpen(false)
  const toggle = () => setIsOpen(prev => !prev)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <div className="hidden md:flex w-[220px] min-h-screen bg-[#1a2e1e] flex-col flex-shrink-0">
        <SidebarContent
          pathname={pathname}
          onNavClick={() => {}}
          user={user}
          onLogout={handleLogout}
        />
      </div>

      {/* ── Mobile Topbar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-[54px] bg-[#1a2e1e] border-b border-white/[0.07] flex items-center px-4 gap-3 z-30">
        <Hamburger open={isOpen} onClick={toggle} />
        <div className="flex items-center gap-2 flex-1">
          <div className="w-7 h-7 bg-[#2e6b35] rounded-[7px] flex items-center justify-center text-[13px]">
            🌱
          </div>
          <span className="text-[13px] font-semibold text-[#e8f2e9]">CropAdvisor</span>
        </div>
        <div className="w-[30px] h-[30px] rounded-full bg-[#2e6b35] border border-[rgba(100,180,110,0.2)] flex items-center justify-center text-[10px] font-semibold text-[#a5d6a7]">
          {user?.fullName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>

      {/* ── Mobile Overlay ── */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/45 backdrop-blur-sm z-40 transition-opacity"
          onClick={close}
        />
      )}

      {/* ── Mobile Sidebar Drawer ── */}
      <div className={`md:hidden fixed top-0 left-0 h-full w-[220px] bg-[#1a2e1e] z-50 flex flex-col
        transition-transform duration-[280ms] ease-[cubic-bezier(0.4,0,0.2,1)]
        ${isOpen ? 'translate-x-0 shadow-[4px_0_32px_rgba(0,0,0,0.4)]' : '-translate-x-full'}`}>
        <SidebarContent
          pathname={pathname}
          onNavClick={close}
          user={user}
          onLogout={handleLogout}
        />
      </div>
    </>
  )
}