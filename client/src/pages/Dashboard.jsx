import { useEffect } from 'react'
import { Link, useOutletContext } from 'react-router-dom'

export default function Dashboard() {
  const { users } = useOutletContext()

  useEffect(() => {
    document.title = `Hand Vein Dashboard (${users.length})`
  }, [users.length])

  return (
    <main className="dashboard-main">
      <section className="simple-dashboard">
        <h1>Dashboard</h1>
        <p>Registered Hand Vein users: {users.length}</p>
        <p>Register and manage user profiles for your biometric system.</p>
        <Link className="simple-content-link" to="/register">Register a user</Link>
        <div className="simple-user-list">
          <h2>Recent registrations</h2>
          {users.length ? users.slice(-5).reverse().map((user) => (
            <p key={user.registrationId}>
              <strong>{user.fullName}</strong> — {user.registrationId}
            </p>
          )) : <p>No Hand Vein users have been registered yet.</p>}
        </div>
      </section>
    </main>
  )
}
