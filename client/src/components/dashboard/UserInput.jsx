import { useState } from 'react'

export default function UserInput() {
  const [name, setName] = useState('')

  return (
    <section className="reference-user-input">
      <span className="reference-eyebrow">PERSONALIZE</span>
      <h2>Name preview</h2>
      <label htmlFor="user-name">Your name</label>
      <input
        id="user-name"
        className="w-full rounded-md border px-3 py-2 text-sm"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Type your name"
        autoComplete="given-name"
      />
      <p className="reference-welcome" aria-live="polite">
        {name.trim() ? `Welcome, ${name.trim()}!` : 'Your welcome message will appear here.'}
      </p>
    </section>
  )
}
