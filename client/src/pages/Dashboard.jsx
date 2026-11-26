import { Card } from '../components/ui/Card'
import MetricCard from '../components/dashboard/MetricCard'
import WelcomeSection from '../components/dashboard/WelcomeSection'

const metrics = [
  { label: 'Registered users', value: '1,250' },
  { label: 'Verified today', value: '1,084' },
  { label: 'Active devices', value: '12' },
]

const sections = {
  Dashboard: {
    title: 'Dashboard',
    description: 'A quick overview of your biometric system.',
  },
  Users: {
    title: 'User Management',
    description: 'Registered users and their hand-vein access status.',
  },
  Settings: {
    title: 'Settings',
    description: 'Manage your biometric workspace preferences.',
  },
}

export default function Dashboard({ activeSection }) {
  const section = sections[activeSection] ?? sections.Dashboard

  return (
    <Card className="reference-overview">
      <WelcomeSection title={section.title} description={section.description} />
      <div className="reference-metrics">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} label={metric.label} value={metric.value} />
        ))}
      </div>
    </Card>
  )
}
