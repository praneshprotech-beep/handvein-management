import { Link, useOutletContext } from 'react-router-dom'
import BiometricArtwork from '../components/BiometricArtwork'

export default function Verification() {
  const { users, currentAccount, connectionId, connectionStatus } = useOutletContext()

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading page-heading-row">
          <div><h1>Verification</h1><p>Scanner and matching capabilities are shown only when backed by the connected system.</p></div>
          <Link className="button button-secondary" to="/history">Activity history</Link>
        </div>

        <section className="verification-console">
          <div className="verification-console-main">
            <div className="verification-console-copy">
              <h2>System status</h2>
              <p>The current backend does not configure a hand-vein scanner or a biometric matching endpoint.</p>
              <div className="scanner-status-line">
                <span><strong>Biometric scanner</strong><small>Not connected</small></span>
                <span className="status-pill pending">Unavailable</span>
              </div>
              <div className="scanner-status-line">
                <span><strong>Realtime server</strong><small>{connectionStatus === 'connected' ? `Connected · ${connectionId}` : 'Connection not established'}</small></span>
                <span className={`status-pill ${connectionStatus === 'connected' ? 'success' : 'pending'}`}>{connectionStatus === 'connected' ? 'Online' : 'Offline'}</span>
              </div>
              <Link className="button button-primary" to={currentAccount?.role === 'admin' ? '/users' : '/'}>{currentAccount?.role === 'admin' ? `View ${users.length} registered profiles` : 'Return to dashboard'}</Link>
            </div>
            <BiometricArtwork />
          </div>
          <div className="verification-notice" role="status">
            <div>
              <strong>No verification was performed</strong>
              <p>The current backend stores user registration details only. It does not accept scan images, calculate a match or confidence score, or save verification attempts. This page will not simulate biometric results.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
