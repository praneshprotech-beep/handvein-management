import { useState } from 'react'
import { BadgeCheck, Fingerprint, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export default function Verification() {
  const { users } = useOutletContext()
  const [selectedId, setSelectedId] = useState('')
  const [result, setResult] = useState(null)
  const selectedUser = users.find((user) => user.registrationId === selectedId)

  function runSimulation(event) {
    event.preventDefault()
    if (!selectedUser) return
    setResult({
      success: Math.random() >= 0.25,
      name: selectedUser.fullName,
      time: new Date().toLocaleTimeString(),
    })
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading">
          <div><span className="eyebrow"><span className="eyebrow-line" /> IDENTITY CHECK</span><h1>Hand Vein Verification</h1><p>Choose a user and run a test.</p></div>
        </div>
        <div className="verification-layout">
          <section className="card verification-card">
            <div className="verification-icon"><Fingerprint size={27} /></div>
            <h2>Verification test</h2>
            <p className="verification-intro">This is a demo. It does not scan a real hand.</p>
            {users.length ? (
              <form className="verification-form" onSubmit={runSimulation}>
                <label htmlFor="verification-user">Choose a user</label>
                <select id="verification-user" value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setResult(null) }} required>
                  <option value="">Choose a user...</option>
                  {users.map((user) => <option key={user.registrationId} value={user.registrationId}>{user.fullName} · {user.registrationId}</option>)}
                </select>
                <Button type="submit" variant="primary" disabled={!selectedUser}><Fingerprint size={16} /> Run test</Button>
              </form>
            ) : (
              <div className="verification-empty"><p>Register a user before running a test.</p><Link to="/register">Register a user</Link></div>
            )}
          </section>
          <section className="card verification-result-card" aria-live="polite">
            <div className="panel-heading"><div><h2>Test result</h2><p>Latest test</p></div></div>
            {result ? (
              <div className={`verification-result ${result.success ? 'is-success' : 'is-failed'}`}>
                {result.success ? <ShieldCheck size={30} /> : <ShieldAlert size={30} />}
                <strong>{result.success ? 'Test passed' : 'Test failed'}</strong>
                <span>{result.name}</span>
                <small>{result.time} · Demo only</small>
              </div>
            ) : (
              <div className="verification-placeholder"><BadgeCheck size={28} /><p>Choose a user and run a test.</p></div>
            )}
          </section>
        </div>
        <p className="simulation-disclaimer"><ShieldAlert size={15} /> This test is only a demo. It does not verify identity.</p>
      </div>
    </main>
  )
}
