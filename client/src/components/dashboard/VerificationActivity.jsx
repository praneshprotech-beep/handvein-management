import { ArrowUpRight, Check, Clock3, X } from 'lucide-react'
import { Card } from '../ui/Card'

export default function VerificationActivity({ activities }) {
  return (
    <Card className="activity-card">
      <div className="panel-heading">
        <div><h2>Recent verification activity</h2><p>Live identity verification attempts</p></div>
        <button className="text-link" type="button">View history <ArrowUpRight size={15} /></button>
      </div>
      <div className="activity-list">
        {activities.length ? activities.map((activity, index) => {
          const successful = activity.result === 'Successful'
          return (
            <div className="activity-item" key={`${activity.name}-${activity.time}`}>
              <div className={`activity-avatar avatar-${index % 4}`}>{activity.initials}</div>
              <div className="activity-info"><strong>{activity.name}</strong><span>{activity.location}</span></div>
              <div className="activity-meta"><span className={`activity-result ${successful ? 'success' : 'failed'}`}>{successful ? <Check size={12} /> : <X size={12} />}{activity.result}</span><span className="activity-time"><Clock3 size={12} />{activity.time}</span></div>
            </div>
          )
        }) : <div className="empty-activity">No activity matches your search.</div>}
      </div>
      <div className="activity-summary"><span><i className="legend-dot green-dot" /> Successful <strong>1,084</strong></span><span><i className="legend-dot red-dot" /> Failed <strong>42</strong></span></div>
    </Card>
  )
}
