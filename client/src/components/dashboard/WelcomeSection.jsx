import { CalendarDays } from 'lucide-react'

export default function WelcomeSection({ title, description }) {
  return (
    <section className="welcome-section">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> BIOMETRIC OVERVIEW</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="date-filter" aria-label="Current dashboard date">
        <CalendarDays size={15} />
        {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date())}
      </div>
    </section>
  )
}
