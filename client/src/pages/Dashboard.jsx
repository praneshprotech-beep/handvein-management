import { useEffect, useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import BiometricArtwork from '../components/BiometricArtwork'

function initials(name = '') {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

export default function Dashboard() {
  const {
    users,
    isLoadingUsers,
    usersError,
    currentAccount,
    connectionStatus,
  } = useOutletContext()

  useEffect(() => {
    document.title = `VEINX Overview (${users.length})`
  }, [users.length])

  const { recentUsers, thisMonth, weeklyRegistrations } = useMemo(() => {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const weekStart = new Date(now)
    weekStart.setHours(0, 0, 0, 0)
    weekStart.setDate(weekStart.getDate() - 6)
    const weekly = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(weekStart)
      day.setDate(weekStart.getDate() + index)
      return { date: day, count: 0 }
    })

    let monthCount = 0
    for (const user of users) {
      const createdAt = new Date(user.createdAt)
      if (Number.isNaN(createdAt.getTime())) continue
      if (createdAt >= monthStart && createdAt <= now) monthCount += 1
      const dayIndex = Math.floor((createdAt - weekStart) / 86400000)
      if (dayIndex >= 0 && dayIndex < weekly.length) weekly[dayIndex].count += 1
    }

    return {
      recentUsers: [...users].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5),
      thisMonth: monthCount,
      weeklyRegistrations: weekly,
    }
  }, [users])

  const maxWeekly = Math.max(1, ...weeklyRegistrations.map(({ count }) => count))
  const handCounts = {
    left: users.filter((user) => user.handSelection === 'Left' || user.handSelection === 'Both').length,
    right: users.filter((user) => user.handSelection === 'Right' || user.handSelection === 'Both').length,
    both: users.filter((user) => user.handSelection === 'Both').length,
  }
  const verifiedCount = users.filter((user) => user.verificationStatus === 'Verified').length
  const pendingCount = users.filter((user) => user.verificationStatus === 'Pending').length

  return (
    <main className="dashboard-main">
      <div className="dashboard-content">
        <section className="welcome-hero">
          <div className="welcome-copy">
            <h1>Welcome back,<br /><span>{currentAccount?.name?.split(' ')[0] || 'operator'}.</span></h1>
            <p>A live view of registered identities, enrollment records, and service status.</p>
            <div className="hero-actions">
              {currentAccount?.role === 'admin' && (
                <Link className="button button-primary hero-button" to="/register">
                  Create identity
                </Link>
              )}
              {currentAccount?.role === 'admin' && <Link className="hero-secondary-link" to="/users">Open identity archive</Link>}
            </div>
            <div className="hero-connection" aria-live="polite">
              <span className={`connection-dot ${connectionStatus === 'connected' ? '' : 'is-offline'}`} />
              <strong>Realtime server connection:</strong>
              <span>{connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'connecting' ? 'Connecting…' : 'Not connected'}</span>
            </div>
          </div>
          <BiometricArtwork />
          <div className="hero-glow" />
        </section>

        <section className="overview-asymmetry" aria-label="Identity overview">
          <article className="identity-total-panel">
            <div className="identity-total-heading">Registered profiles</div>
            <div className="identity-total-value">{isLoadingUsers || usersError ? '—' : users.length}</div>
            <p>Profiles in the connected database</p>
          </article>
          <div className="overview-rail">
            <article className="overview-rail-item">
              <div><span>Hand selected</span><strong>{isLoadingUsers || usersError ? '—' : `${handCounts.left} left · ${handCounts.right} right`}</strong><small>{isLoadingUsers || usersError ? '— profiles include both hands' : `${handCounts.both} profiles include both hands`}</small></div>
            </article>
            <article className="overview-rail-item">
              <div><span>Registered this month</span><strong>{isLoadingUsers || usersError ? '—' : thisMonth}</strong><small>Based on saved profile dates</small></div>
            </article>
            <article className="overview-rail-item">
              <div><span>Realtime connection</span><strong>{connectionStatus === 'connected' ? 'Online' : connectionStatus === 'connecting' ? 'Connecting' : 'Offline'}</strong></div>
            </article>
            <article className="overview-rail-item">
              <div><span>Verification status</span><strong>{isLoadingUsers || usersError ? '—' : `${verifiedCount} verified · ${pendingCount} pending`}</strong><small>Stored profile status</small></div>
            </article>
          </div>
        </section>

        <nav className="quick-action-rail" aria-label="Quick actions">
          <span className="quick-action-label">Quick actions</span>
          {currentAccount?.role === 'admin' && <Link to="/register">New registration</Link>}
          {currentAccount?.role === 'admin' && <Link to="/users">Identity archive</Link>}
          <Link to="/verification">Verification lab</Link>
        </nav>

        <div className="dashboard-grid dashboard-grid-primary">
          <section className="card table-card">
            <div className="panel-heading">
              <div><h2>Recent registrations</h2><p>Profiles from the connected database</p></div>
              {currentAccount?.role === 'admin' && <Link className="text-link" to="/users">Open archive</Link>}
            </div>
            <div className="table-scroll">
              <table className="users-table dashboard-user-table">
                <thead><tr><th>Name</th><th>Registered</th><th>Hand</th><th>Status</th></tr></thead>
                <tbody>
                  {recentUsers.map((user, index) => (
                    <tr key={user.registrationId}>
                      <td><div className="table-user"><span className={`user-avatar ${['blue', 'violet', 'green', 'coral'][index % 4]}`}>{initials(user.fullName)}</span><span><strong>{user.fullName}</strong><small>{user.email}</small></span></div></td>
                      <td className="registered-date">{formatDate(user.createdAt)}</td>
                      <td>{user.handSelection || '—'}</td>
                      <td><span className={`status-pill ${user.verificationStatus === 'Verified' ? 'success' : user.verificationStatus === 'Rejected' ? 'failed' : 'pending'}`}><span />{user.verificationStatus || 'Pending'}</span></td>
                    </tr>
                  ))}
                  {!recentUsers.length && (
                    <tr><td className="empty-row" colSpan="4">{isLoadingUsers ? 'Loading profiles…' : usersError ? 'User profiles are unavailable until the API reconnects.' : 'No user profiles are stored yet.'}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {users.length > 5 && <div className="panel-footer"><span>Showing <strong>5</strong> recent records</span>{currentAccount?.role === 'admin' && <Link className="footer-link" to="/users">See all identities</Link>}</div>}
          </section>

          <section className="card chart-card registration-chart">
            <div className="panel-heading">
              <div><h2>Registration activity</h2><p>Profile records created in the last seven days</p></div>
              <span className="chart-period-label">Last 7 days</span>
            </div>
            {users.some((user) => user.createdAt && !Number.isNaN(new Date(user.createdAt).getTime())) ? (
              <>
                <div className="chart-summary"><strong>{weeklyRegistrations.reduce((total, day) => total + day.count, 0)}</strong><small>registrations this week</small></div>
                <div className="bar-chart registration-bars" aria-label="Daily user registrations in the last seven days">
                  {weeklyRegistrations.map(({ date, count }) => (
                    <div className="chart-column" key={date.toISOString()}>
                      <span className="registration-bar-value">{count || ''}</span>
                      <div className="chart-bars"><span className="bar-success" style={{ height: `${Math.max(count ? 8 : 3, (count / maxWeekly) * 74)}px` }} /></div>
                      <span className="chart-day">{new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="analytics-empty"><p>Registration trend appears when saved records include creation dates.</p></div>
            )}
            <div className="chart-footnote">User records created</div>
          </section>
        </div>

        <div className="dashboard-grid dashboard-grid-secondary">
          <section className="card capability-card">
            <div className="panel-heading"><div><h2>Verification analytics</h2><p>Available system data</p></div></div>
            <div className="capability-note">
              <div><strong>{isLoadingUsers || usersError ? '— verified · — pending' : `${verifiedCount} verified · ${pendingCount} pending`}</strong><p>Profile statuses are stored in the database. Biometric matching still requires a connected scanner and verification service.</p></div>
            </div>
            <Link className="text-link capability-link" to="/history">View activity history</Link>
          </section>
          <section className="card workspace-card">
            <div className="panel-heading"><div><h2>Workspace status</h2><p>Live application connectivity</p></div></div>
            <div className="workspace-status-row"><div><strong>Realtime server</strong><small>{connectionStatus === 'connected' ? 'Socket connection established' : 'Waiting for socket connection'}</small></div><span className={`status-pill ${connectionStatus === 'connected' ? 'success' : 'pending'}`}>{connectionStatus === 'connected' ? 'Online' : 'Offline'}</span></div>
            <p className="workspace-disclaimer">Connection identifiers are kept private.</p>
          </section>
        </div>
      </div>
    </main>
  )
}
