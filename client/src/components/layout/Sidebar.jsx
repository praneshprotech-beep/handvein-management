import { NavLink } from 'react-router-dom'

const navigationItems = [
  { label: 'Dashboard', to: '/', end: true },
  { label: 'Verification', to: '/verification' },
  { label: 'Settings', to: '/settings' },
  { label: 'AI Assistant', to: '/ai' },
]

export default function Sidebar({
  mobileOpen,
  onNavigate,
  currentAccount,
}) {
  const items = currentAccount?.role === 'admin'
    ? [
      navigationItems[0],
      { label: 'User Registration', to: '/register' },
      { label: 'User Management', to: '/users' },
      ...navigationItems.slice(1),
    ]
    : navigationItems

  return (
    <aside className={`simple-sidebar${mobileOpen ? ' is-mobile-open' : ''}`} aria-label="Hand Vein navigation">
      <h2>Menu</h2>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {items.map(({ label, to, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `simple-nav-link${isActive ? ' active' : ''}`}
            onClick={onNavigate}
          >
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
