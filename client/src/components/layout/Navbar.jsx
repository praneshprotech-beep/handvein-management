import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Navbar({
  onOpenMenu,
  onLogout,
  currentAccount,
  connectionStatus,
}) {
  const [logoutError, setLogoutError] = useState('')

  async function logout() {
    setLogoutError('')
    try {
      await onLogout()
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  const initials = currentAccount?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMenu}
          >
            <Menu size={19} />
          </button>
          <div className="mobile-brand"><span>VEINX</span></div>
          <div className="topbar-context">
            <span>VEINX</span>
            <strong>Operations console</strong>
          </div>
        </div>
        <div className="topbar-actions">
          <div className={`connection-chip ${connectionStatus}`} aria-live="polite">
            <span className="connection-dot" />
            <span className="connection-copy">
              <strong>{connectionStatus === 'connected' ? 'Connected to server' : connectionStatus === 'connecting' ? 'Connecting to server' : 'Server disconnected'}</strong>
              <code>{connectionStatus === 'connected' ? 'Realtime connection active' : 'Connection status'}</code>
            </span>
          </div>
          <span className="topbar-divider" />
          <Link className="account-register-link" to="/account/register">
            Create account
          </Link>
          <div className="profile-button">
            <span className="admin-avatar">{initials || 'VS'}</span>
            <span className="admin-copy">
              <strong>{currentAccount?.name || 'Account'}</strong>
              <small>{currentAccount?.role === 'admin' ? 'Administrator' : 'Workspace member'}</small>
            </span>
            <button type="button" className="topbar-signout" onClick={logout}>Sign out</button>
          </div>
        </div>
      </header>
      {logoutError && <p className="auth-nav-error" role="alert">{logoutError}</p>}
    </>
  )
}
