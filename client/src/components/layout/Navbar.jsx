import { Menu } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Navbar({ onOpenMenu }) {
  return (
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
        <Link to="/login" title="Authentication is not connected">Login</Link>
        <Link to="/logout" title="Authentication is not connected">Logout</Link>
      </div>
    </header>
  )
}
