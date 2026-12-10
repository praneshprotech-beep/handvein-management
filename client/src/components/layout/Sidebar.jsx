import { useState } from 'react'
import {
  Activity,
  BarChart3,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ScanLine,
  Settings2,
  UserRoundPlus,
  UsersRound,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const coreLinks = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Verification Lab', to: '/verification', icon: ScanLine },
  { label: 'Activity History', to: '/history', icon: Activity },
  { label: 'Intelligence & Analytics', to: '/analytics', icon: BarChart3 },
]

export default function Sidebar({
  mobileOpen,
  onNavigate,
  currentAccount,
  connectionStatus,
  onLogout,
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const isAdmin = currentAccount?.role === 'admin'
  const links = [
    ...coreLinks.slice(0, 1),
    ...(isAdmin ? [
      { label: 'New Registration', to: '/register', icon: UserRoundPlus },
      { label: 'Identity Archive', to: '/users', icon: UsersRound },
    ] : []),
    ...coreLinks.slice(1),
    { label: 'Settings', to: '/settings', icon: Settings2 },
    { label: 'AI Assistant', to: '/ai', icon: MessageSquare },
  ]

  async function logout() {
    setLogoutError('')
    try {
      await onLogout()
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  return (
    <aside
      className={`sidebar${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}
      aria-label="VEINX navigation"
    >
      <div className="sidebar-brand">
        <span className="brand-copy">
          <strong>VEINX</strong>
          <span>Hand Vein Management</span>
        </span>
        <button
          className="sidebar-collapse"
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed((value) => !value)}
        >
          <ChevronLeft size={13} />
        </button>
      </div>

      <div className="sidebar-label">Workspace</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={onNavigate}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
            <span className="nav-active-dot" />
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-help">
        <span className={`online-dot ${connectionStatus === 'connected' ? '' : 'is-offline'}`} />
        <div>
          <strong>{connectionStatus === 'connected' ? 'Realtime connected' : 'Realtime unavailable'}</strong>
          <span>Realtime service</span>
        </div>
      </div>

      <div className="sidebar-bottom">
        <button className="nav-item logout-item" type="button" onClick={logout} title={collapsed ? 'Sign out' : undefined}>
          <LogOut size={17} aria-hidden="true" />
          <span>Sign out</span>
        </button>
        {logoutError && <p className="sidebar-error" role="alert">{logoutError}</p>}
        <div className="sidebar-version"><span>VEINX workspace</span><span>v1.0</span></div>
      </div>
    </aside>
  )
}
