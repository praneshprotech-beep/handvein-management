import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'

export default function Analytics() {
  const { users, isLoadingUsers, usersError } = useOutletContext()
  const monthly = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
      const count = users.filter((user) => {
        const createdAt = new Date(user.createdAt)
        return !Number.isNaN(createdAt.getTime())
          && createdAt.getFullYear() === month.getFullYear()
          && createdAt.getMonth() === month.getMonth()
      }).length
      return {
        label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(month),
        count,
      }
    })
  }, [users])
  const maxMonthly = Math.max(1, ...monthly.map(({ count }) => count))
  const withDates = users.filter((user) => user.createdAt && !Number.isNaN(new Date(user.createdAt).getTime())).length
  const leftHand = users.filter((user) => user.handSelection === 'Left' || user.handSelection === 'Both').length
  const rightHand = users.filter((user) => user.handSelection === 'Right' || user.handSelection === 'Both').length

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading">
          <div><h1>Analytics</h1><p>Registration metrics calculated from records returned by your API.</p></div>
        </div>
        <div className="stats-grid analytics-stats">
          <article className="card stat-card"><p className="stat-label">Registered users</p><div className="stat-value-row"><strong>{isLoadingUsers || usersError ? '—' : users.length}</strong></div><p className="stat-detail detail-muted">Profiles in the database</p></article>
          <article className="card stat-card"><p className="stat-label">Left hand selected</p><div className="stat-value-row"><strong>{isLoadingUsers || usersError ? '—' : leftHand}</strong></div><p className="stat-detail detail-muted">Saved user profiles</p></article>
          <article className="card stat-card"><p className="stat-label">Right hand selected</p><div className="stat-value-row"><strong>{isLoadingUsers || usersError ? '—' : rightHand}</strong></div><p className="stat-detail detail-muted">Saved user profiles</p></article>
          <article className="card stat-card"><p className="stat-label">Records with dates</p><div className="stat-value-row"><strong>{isLoadingUsers || usersError ? '—' : withDates}</strong></div><p className="stat-detail detail-muted">Used for registration trends</p></article>
        </div>
        <div className="dashboard-grid dashboard-grid-secondary analytics-grid">
          <section className="card chart-card analytics-chart">
            <div className="panel-heading"><div><h2>Monthly registrations</h2><p>Saved profile dates over the last six months</p></div></div>
            {usersError ? (
              <div className="analytics-empty"><p>Registration data is unavailable until the API reconnects.</p></div>
            ) : isLoadingUsers ? (
              <div className="analytics-empty"><p>Loading registration records…</p></div>
            ) : withDates ? (
              <>
                <div className="chart-summary"><strong>{monthly.reduce((total, month) => total + month.count, 0)}</strong><small>registrations in this period</small></div>
                <div className="bar-chart registration-bars analytics-bars">
                  {monthly.map(({ label, count }) => (
                    <div className="chart-column" key={label}>
                      <span className="registration-bar-value">{count || ''}</span>
                      <div className="chart-bars"><span className="bar-success" style={{ height: `${Math.max(count ? 8 : 3, (count / maxMonthly) * 90)}px` }} /></div>
                      <span className="chart-day">{label}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="analytics-empty"><p>There are no saved registration dates to chart.</p></div>}
            <div className="chart-footnote">User records created</div>
          </section>
          <section className="card capability-card">
            <div className="panel-heading"><div><h2>Verification metrics</h2><p>Requires scanner results from the backend</p></div></div>
            <div className="capability-note"><div><strong>Not available</strong><p>Success rates, failed attempts, and confidence scores are unavailable because no verification service or attempt history is implemented.</p></div></div>
            <div className="verification-metric-placeholder"><span>Successful matches</span><strong>—</strong><span>Failed attempts</span><strong>—</strong><span>Confidence score</span><strong>—</strong></div>
          </section>
        </div>
        <p className="analytics-integrity-note">Metrics are derived from live user records only. No verification values or profile data are simulated.</p>
      </div>
    </main>
  )
}
