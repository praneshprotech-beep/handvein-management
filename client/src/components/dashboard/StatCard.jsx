import { ArrowUpRight, BadgeCheck, ScanFace, ShieldAlert, Users } from 'lucide-react'
import { Card } from '../ui/Card'

const icons = { Users, BadgeCheck, ShieldAlert, ScanFace }

export default function StatCard({ stat }) {
  const Icon = icons[stat.icon]

  return (
    <Card className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-icon ${stat.tone}`}><Icon size={19} strokeWidth={1.9} /></div>
        <span className="stat-period">Today</span>
      </div>
      <p className="stat-label">{stat.label}</p>
      <div className="stat-value-row"><strong>{stat.value}</strong><ArrowUpRight size={17} className="stat-trend-icon" /></div>
      <p className={`stat-detail ${stat.tone === 'amber' ? 'detail-muted' : ''}`}>{stat.detail}</p>
    </Card>
  )
}
