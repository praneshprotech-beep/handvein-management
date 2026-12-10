import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { usersApi } from '../api'

const activityLabels = {
  registered: 'Registered',
  profile_updated: 'Profile updated',
  deleted: 'Deleted',
  verification_updated: 'Verification status updated',
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString()
}

export default function VerificationHistory() {
  const { recordsRevision } = useOutletContext()
  const [activities, setActivities] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    usersApi.activities()
      .then(({ data }) => {
        if (!active) return
        setActivities(data)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        setError(requestError.message || 'Activity history could not be loaded.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [recordsRevision])

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading">
          <div><h1>Activity history</h1><p>Registration, profile, and verification-status changes from the database.</p></div>
        </div>
        <section className="card history-empty-card">
          <h2>Recent profile activity</h2>
          {error ? (
            <p className="form-alert" role="alert">{error}</p>
          ) : isLoading ? (
            <p role="status">Loading activity history…</p>
          ) : activities.length ? (
            <div className="table-scroll">
              <table className="users-table">
                <thead><tr><th>User</th><th>User ID</th><th>Activity</th><th>Date and time</th><th>Verification status</th></tr></thead>
                <tbody>
                  {activities.map((activity, index) => (
                    <tr key={`${activity.userId}-${activity.createdAt}-${index}`}>
                      <td>{activity.userName}</td>
                      <td>{activity.userId}</td>
                      <td>{activityLabels[activity.activityType] || 'Profile activity'}</td>
                      <td>{formatDate(activity.createdAt)}</td>
                      <td>{activity.verificationStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No profile activity has been recorded yet.</p>
          )}
          <div className="history-requirement">Biometric scan attempts are not recorded because no scanner or biometric verification service is connected.</div>
        </section>
      </div>
    </main>
  )
}
