import { useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export default function Login() {
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Demo sign-in form submitted. Authentication is not connected.')
  }

  return (
    <Card className="reference-login">
      <div className="reference-login-header">
        <div>
          <span className="reference-eyebrow">SECURE ACCESS</span>
          <h2>Login to your account</h2>
          <p>Sign in to manage your biometric workspace.</p>
        </div>
        <div className="reference-login-actions">
          <button className="reference-text-button" type="button" onClick={() => setMessage('Account creation is not connected in this demo.')}>
            Sign Up
          </button>
          <button className="reference-text-button" type="button" onClick={() => setMessage('User enrollment is available from User Management.')}>
            Enroll User
          </button>
        </div>
      </div>
      <form className="reference-login-form" onSubmit={handleSubmit}>
        <div className="reference-login-field">
          <label htmlFor="account-email">Email</label>
          <input id="account-email" className="w-full rounded-md border px-3 py-2 text-sm" type="email" placeholder="name@example.com" autoComplete="email" required />
        </div>
        <div className="reference-login-field">
          <div className="reference-password-label">
            <label htmlFor="account-password">Password</label>
            <button className="reference-text-button" type="button" onClick={() => setMessage('Password recovery is not connected in this demo.')}>
              Forgot your password?
            </button>
          </div>
          <input id="account-password" className="w-full rounded-md border px-3 py-2 text-sm" type="password" autoComplete="current-password" required />
        </div>
        <Button className="reference-submit-button" variant="primary" type="submit">Login</Button>
        <Button className="reference-google-button" variant="secondary" type="button" onClick={() => setMessage('Google sign-in is not connected in this demo.')}>
          Continue with Google
        </Button>
        {message && <p className="reference-form-message" role="status">{message}</p>}
      </form>
    </Card>
  )
}
