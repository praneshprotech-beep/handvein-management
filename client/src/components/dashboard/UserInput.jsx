import { useState } from 'react'

export default function UserInput() {
  const [name, setName] = useState('')

  return (
    <section className="reference-user-input">
      <h2>User Input</h2>
      <label htmlFor="user-name">Please Enter Value</label>
      <input
        id="user-name"
        className="w-full rounded-md border px-3 py-2 text-sm"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Please Enter Value"
        autoComplete="given-name"
      />
      <p className="reference-welcome" aria-live="polite">
        {name.trim() ? `Welcome, ${name.trim()}!` : 'Welcome'}
      </p>
    </section>
  )
}
