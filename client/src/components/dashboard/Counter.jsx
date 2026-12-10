import { useState } from 'react'
import { Button } from '../ui/Button'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <section className="reference-counter" aria-label="Counter app">
      <div className="reference-panel-heading">
        <h2>Counter App</h2>
      </div>
      <output className="reference-count" aria-live="polite">{count}</output>
      <div className="reference-counter-controls">
        <Button
          className="reference-counter-button"
          variant="primary"
          onClick={() => setCount((value) => value + 1)}
        >
          Increase
        </Button>
        <Button
          className="reference-counter-button"
          variant="primary"
          onClick={() => setCount((value) => value - 1)}
        >
          Decrease
        </Button>
      </div>
    </section>
  )
}
