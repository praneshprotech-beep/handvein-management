import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Navbar({ onOpenMenu, onLogout, currentAccount }) {
  const [logoutError, setLogoutError] = useState('')

  async function logout() {
    setLogoutError('')
    try {
      await onLogout()
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    }
  }

  return (
    <>
      <header className="simple-topbar">
        <div className="simple-menu">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMenu}
          >
            <Menu size={18} />
          </button>
          <Link className="simple-utility-link" to="/file">File</Link>
          <Link className="simple-utility-link" to="/edit">Edit</Link>
          <Link className="simple-utility-link" to="/help">Help</Link>
        </div>
        <h1>Hand Vein Biometric Management System</h1>
        <div className="simple-account-actions">
          {currentAccount && <span className="account-name">{currentAccount.name}</span>}
          <Link to="/account/register">Register</Link>
          {currentAccount
            ? <button type="button" onClick={logout}>Logout</button>
            : <Link to="/login">Login</Link>}
        </div>
      </header>
      {logoutError && <p className="auth-nav-error" role="alert">{logoutError}</p>}
    </>
  )
}
