import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export default function Login({ onLogin, authError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)
    try {
      await onLogin({ email, password })
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      setMessage(error.message || 'Login failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="eyebrow"><span className="eyebrow-line" /> SECURE ACCESS</span>
        <h1>Login to your account</h1>
        <p>Sign in to manage your biometric workspace.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="login-email">Email</label>
          <input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </Button>
        </form>
        {(message || authError || location.state?.message) && (
          <p className={`auth-message${message || authError ? ' is-error' : ''}`} role={message || authError ? 'alert' : 'status'}>
            {message || authError || location.state.message}
          </p>
        )}
        <p className="auth-switch">New here? <Link to="/account/register">Create an account</Link></p>
      </section>
    </main>
  )
}
