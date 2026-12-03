import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export default function AccountRegistration({ onRegister }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    department: '',
    age: '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)
    try {
      await onRegister({ ...form, age: Number(form.age) })
      setMessage('Registration successful. You can now log in.')
      setForm({ name: '', email: '', department: '', age: '', password: '' })
    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="eyebrow"><span className="eyebrow-line" /> SECURE ACCESS</span>
        <h1>Create an account</h1>
        <p>Register to securely access the Hand Vein Management System.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="account-name">Name</label>
          <input id="account-name" name="name" autoComplete="name" minLength="2" maxLength="100" value={form.name} onChange={updateField} required />
          <label htmlFor="account-email">Email</label>
          <input id="account-email" name="email" type="email" autoComplete="email" maxLength="254" value={form.email} onChange={updateField} required />
          <label htmlFor="account-department">Department</label>
          <input id="account-department" name="department" minLength="2" maxLength="100" value={form.department} onChange={updateField} required />
          <label htmlFor="account-age">Age</label>
          <input id="account-age" name="age" type="number" min="1" max="120" step="1" value={form.age} onChange={updateField} required />
          <label htmlFor="account-password">Password</label>
          <input id="account-password" name="password" type="password" autoComplete="new-password" minLength="8" maxLength="72" value={form.password} onChange={updateField} required />
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Register'}
          </Button>
        </form>
        {message && <p className="auth-message" role="status">{message}</p>}
        <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  )
}
