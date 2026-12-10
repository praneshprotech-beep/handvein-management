import { useOutletContext } from 'react-router-dom'
import BiometricArtwork from '../components/BiometricArtwork'
import HandVeinRegistrationForm from '../components/forms/HandVeinRegistrationForm'

export default function UserRegistration() {
  const { users, onUserCreate } = useOutletContext()

  async function registerUser(values) {
    const user = {
      ...values,
      email: values.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    }
    return onUserCreate(user)
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading page-heading-row">
          <div><h1>New registration</h1><p>Create a database-backed identity profile for hand-vein enrollment.</p></div>
        </div>
        <section className="enrollment-layout">
          <aside className="enrollment-aside">
            <BiometricArtwork />
            <div className="enrollment-aside-copy">
              <h2>Enrollment profile</h2>
              <p>This enrollment stores the user's contact details and selected hand. A scanner image is not collected by the current API.</p>
            </div>
            <div className="enrollment-security-note">Profile data is validated before it is saved.</div>
          </aside>
          <section className="card feature-card">
            <HandVeinRegistrationForm users={users} onRegister={registerUser} />
          </section>
        </section>
      </div>
    </main>
  )
}
