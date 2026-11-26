import { useState } from 'react'
import { Button } from '../ui/Button'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <section className="reference-counter" aria-label="Counter app">
      <div className="reference-panel-heading">
        <div>
          <span className="reference-eyebrow">QUICK TOOL</span>
          <h2>Counter</h2>
        </div>
        <Button
          className="reference-counter-reset"
          variant="ghost"
          onClick={() => setCount(0)}
          aria-label="Reset counter"
        >
          Reset
        </Button>
      </div>
      <output className="reference-count" aria-live="polite">{count}</output>
      <p className="reference-counter-caption">Use the controls to adjust your count.</p>
      <div className="reference-counter-controls">
        <Button
          className="reference-counter-button"
          variant="secondary"
          onClick={() => setCount((value) => value - 1)}
          aria-label="Decrease counter"
        >
          −
        </Button>
        <Button
          className="reference-counter-button"
          variant="primary"
          onClick={() => setCount((value) => value + 1)}
          aria-label="Increase counter"
        >
          +
        </Button>
      </div>
    </section>
  )
}
