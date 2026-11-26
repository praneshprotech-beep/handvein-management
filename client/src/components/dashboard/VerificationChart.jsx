import { ArrowUpRight, ChevronDown, TrendingUp } from 'lucide-react'
import { Card } from '../ui/Card'

export default function VerificationChart({ data }) {
  return (
    <Card className="chart-card">
      <div className="panel-heading">
        <div><h2>Verification success statistics</h2><p>Verification trends over the past 7 days</p></div>
        <button className="chart-filter" type="button">This week <ChevronDown size={14} /></button>
      </div>
      <div className="chart-summary"><strong>1,084</strong><span className="chart-change"><TrendingUp size={14} /> 12.8%</span><small>successful verifications</small></div>
      <div className="chart-legend"><span><i className="legend-dot chart-blue" />Successful</span><span><i className="legend-dot chart-light" />Failed</span><span className="chart-scale">Attempts per day</span></div>
      <div className="bar-chart" role="img" aria-label="Bar chart showing successful and failed verification counts over seven days">
        {data.map((item) => (
          <div className="chart-column" key={item.day}>
            <div className="chart-bars">
              <span className="bar-failed" style={{ height: `${item.failed}%` }} title={`${item.failed} failed`} />
              <span className="bar-success" style={{ height: `${item.success}%` }} title={`${item.success} successful`} />
            </div>
            <span className="chart-day">{item.day}</span>
          </div>
        ))}
      </div>
      <button className="chart-footer-link" type="button">View detailed analytics <ArrowUpRight size={14} /></button>
    </Card>
  )
}
