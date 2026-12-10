import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BiometricArtwork from '../components/BiometricArtwork'
import { Button } from '../components/ui/Button'

export default function Login({ onLogin, authError, connectionId, connectionStatus }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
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
    <main className="auth-page premium-auth-page">
      <section className="auth-showcase">
        <div className="auth-showcase-brand">VEINX</div>
        <div className="auth-showcase-copy"><h2>Secure access to <span>your workspace.</span></h2><p>Sign in to manage enrollment records and user accounts.</p></div>
        <BiometricArtwork />
        <div className="auth-trust-note">Protected with secure account authentication</div>
      </section>
      <section className="auth-card">
        <h1>Welcome back</h1>
        <p>Sign in to manage your biometric workspace.</p>
        <div className={`auth-server-status ${connectionStatus}`} aria-live="polite">
          <span className="connection-dot" />
          <span>{connectionStatus === 'connected' && connectionId
            ? `Connected to server with ID: ${connectionId}`
            : connectionStatus === 'connecting' ? 'Connecting to the realtime server…' : 'Realtime server is disconnected'}</span>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="login-email">Email address</label>
          <span className="auth-input-wrap"><input id="login-email" type="email" autoComplete="email" placeholder="you@organization.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></span>
          <label htmlFor="login-password">Password</label>
          <span className="auth-input-wrap"><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button className="password-visibility" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Verifying account...' : 'Sign in securely'}
          </Button>
        </form>
        {(message || authError || location.state?.message) && (
          <p className={`auth-message${message || authError ? ' is-error' : ''}`} role={message || authError ? 'alert' : 'status'}>
            {message || authError || location.state.message}
          </p>
        )}
        <p className="auth-switch">New to VEINX? <Link to="/account/register">Create an account</Link></p>
      </section>
    </main>
  )
}
