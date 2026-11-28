import { useOutletContext } from 'react-router-dom'
import HandVeinRegistrationForm from '../components/forms/HandVeinRegistrationForm'

export default function UserRegistration() {
  const { users, onUserCreate } = useOutletContext()

  async function registerUser(values) {
    const user = {
      ...values,
      email: values.email.toLowerCase(),
      registrationId: values.registrationId.toUpperCase(),
      createdAt: new Date().toISOString(),
    }
    await onUserCreate(user)
    return true
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading">
          <div><span className="eyebrow"><span className="eyebrow-line" /> USER ENROLLMENT</span><h1>User Registration</h1><p>Enter the user's details to register them.</p></div>
        </div>
        <section className="card feature-card">
          <HandVeinRegistrationForm users={users} onRegister={registerUser} />
        </section>
      </div>
    </main>
  )
}
