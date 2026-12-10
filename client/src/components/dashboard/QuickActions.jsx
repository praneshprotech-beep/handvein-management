import { Activity, ArrowRight, FileDown, ScanLine, UserRoundPlus } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

const actions = [
  { label: 'Add new user', description: 'Register a person in the system', icon: UserRoundPlus, action: 'Add new user' },
  { label: 'Verify identity', description: 'Start a sample verification', icon: ScanLine, action: 'Verify identity' },
  { label: 'Download report', description: 'Export a dashboard summary', icon: FileDown, action: 'Download report' },
]

export default function QuickActions({ onAction, onSystemCheck, checkState }) {
  return (
    <Card className="quick-actions-card">
      <div className="panel-heading"><div><h2>Quick actions</h2><p>Common tasks, right at your fingertips</p></div></div>
      <div className="quick-action-list">
        {actions.map(({ label, description, icon: Icon, action }) => (
          <button className="quick-action" type="button" key={label} onClick={() => onAction(action)}>
            <span className="quick-action-icon"><Icon size={17} /></span>
            <span className="quick-action-copy"><strong>{label}</strong><small>{description}</small></span>
            <ArrowRight size={16} className="quick-action-arrow" />
          </button>
        ))}
      </div>
      <div className="system-check">
        <div className="system-check-copy"><span className="system-check-icon"><Activity size={16} /></span><span><strong>System health check</strong><small>{checkState.message}</small></span></div>
        <Button variant="secondary" className="check-button" onClick={onSystemCheck} disabled={checkState.loading}>
          {checkState.loading ? 'Checking…' : 'Run check'}
        </Button>
      </div>
    </Card>
  )
}
