import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import BiometricArtwork from '../components/BiometricArtwork'

export default function Verification() {
  const { users, currentAccount, connectionStatus, onVerificationStatusChange } = useOutletContext()
  const [selectedId, setSelectedId] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [statusError, setStatusError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const selectedUser = users.find((user) => user.registrationId === selectedId)

  async function updateStatus(verificationStatus) {
    if (!selectedUser || !onVerificationStatusChange) return
    setIsSaving(true)
    setStatusMessage('')
    setStatusError('')
    try {
      await onVerificationStatusChange(selectedUser.registrationId, verificationStatus)
      setStatusMessage(`${selectedUser.fullName}'s status was updated.`)
    } catch (error) {
      setStatusError(error.message || 'Verification status could not be updated.')
    } finally {
      setIsSaving(false)
    }
  }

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
                <span><strong>Realtime server</strong><small>{connectionStatus === 'connected' ? 'Connection established' : 'Connection not established'}</small></span>
                <span className={`status-pill ${connectionStatus === 'connected' ? 'success' : 'pending'}`}>{connectionStatus === 'connected' ? 'Online' : 'Offline'}</span>
              </div>
              <div className="scanner-status-line">
                <span><strong>Saved user status</strong><small>{selectedUser ? `${selectedUser.fullName} · ${selectedUser.verificationStatus || 'Pending'}` : 'Select a registered profile'}</small></span>
              </div>
              {currentAccount?.role === 'admin' && (
                <div className="form-field">
                  <label htmlFor="verification-user">Registered user</label>
                  <select id="verification-user" value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setStatusMessage(''); setStatusError('') }}>
                    <option value="">Select a profile</option>
                    {users.map((user) => (
                      <option key={user.registrationId} value={user.registrationId}>{user.fullName} · {user.email}</option>
                    ))}
                  </select>
                </div>
              )}
              {currentAccount?.role === 'admin' && selectedUser && (
                <div className="form-actions">
                  <button className="button button-primary" type="button" disabled={isSaving || selectedUser.verificationStatus === 'Verified'} onClick={() => updateStatus('Verified')}>Mark verified</button>
                  <button className="button button-secondary" type="button" disabled={isSaving || selectedUser.verificationStatus === 'Pending'} onClick={() => updateStatus('Pending')}>Set pending</button>
                  <button className="button button-secondary" type="button" disabled={isSaving || selectedUser.verificationStatus === 'Rejected'} onClick={() => updateStatus('Rejected')}>Reject</button>
                </div>
              )}
              {statusMessage && <p className="form-success" role="status">{statusMessage}</p>}
              {statusError && <p className="form-alert" role="alert">{statusError}</p>}
              <Link className="button button-primary" to={currentAccount?.role === 'admin' ? '/users' : '/'}>{currentAccount?.role === 'admin' ? `View ${users.length} registered profiles` : 'Return to dashboard'}</Link>
            </div>
            <BiometricArtwork />
          </div>
          <div className="verification-notice" role="status">
            <div>
              <strong>No verification was performed</strong>
              <p>Status changes record a staff review only. The current backend does not accept scan images, calculate a biometric match or confidence score, or save scanner attempts.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
