import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BiometricArtwork from '../components/BiometricArtwork'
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
  const [showPassword, setShowPassword] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)
    try {
      await onRegister({ ...form, age: Number(form.age) })
      navigate('/login', {
        replace: true,
        state: {
          message: 'Registration successful. Sign in with your new account.',
          from: location.state?.from,
        },
      })
    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page premium-auth-page">
      <section className="auth-showcase">
        <div className="auth-showcase-brand">VEINX</div>
        <div className="auth-showcase-copy"><h2>One platform.<br /><span>Stronger identity.</span></h2><p>Create an account to manage your organization's hand-vein enrollment profiles.</p></div>
        <BiometricArtwork />
        <div className="auth-trust-note">Account credentials are securely hashed by the server</div>
      </section>
      <section className="auth-card">
        <h1>Create an account</h1>
        <p>Register to securely access the Hand Vein Management System.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="account-name">Name</label>
          <input id="account-name" name="name" autoComplete="name" minLength="2" maxLength="100" placeholder="Your full name" value={form.name} onChange={updateField} required />
          <label htmlFor="account-email">Email</label>
          <input id="account-email" name="email" type="email" autoComplete="email" maxLength="254" placeholder="you@organization.com" value={form.email} onChange={updateField} required />
          <label htmlFor="account-department">Department</label>
          <input id="account-department" name="department" minLength="2" maxLength="100" placeholder="e.g. Security operations" value={form.department} onChange={updateField} required />
          <label htmlFor="account-age">Age</label>
          <input id="account-age" name="age" type="number" min="1" max="120" step="1" placeholder="Your age" value={form.age} onChange={updateField} required />
          <label htmlFor="account-password">Password</label>
          <span className="auth-input-wrap"><input id="account-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength="8" maxLength="72" placeholder="At least 8 characters" value={form.password} onChange={updateField} required /><button className="password-visibility" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create secure account'}
          </Button>
        </form>
        {message && <p className={`auth-message${message.toLowerCase().includes('failed') ? ' is-error' : ''}`} role="status">{message}</p>}
        <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  )
}
