import { ArrowUpRight, Cpu, MoreHorizontal, Wifi } from 'lucide-react'
import { Card } from '../ui/Card'

export default function DeviceStatus({ devices, activeCount = 12 }) {
  return (
    <Card className="device-card">
      <div className="panel-heading">
        <div><h2>Biometric device status</h2><p>Connected devices across your campus</p></div>
        <button className="icon-subtle" type="button" aria-label="Device options"><MoreHorizontal size={19} /></button>
      </div>
      <div className="device-overview">
        <div className="device-overview-icon"><Cpu size={21} /></div>
        <div><strong>{activeCount} <span>/ 12</span></strong><small>Devices active</small></div>
        <span className="online-indicator"><i /> Healthy</span>
      </div>
      <div className="device-list">
        {devices.length ? devices.map((device) => (
          <div className="device-row" key={device.id}>
            <div className={`device-symbol ${device.status === 'Online' ? 'device-online' : 'device-maintenance'}`}><Wifi size={16} /></div>
            <div className="device-info"><strong>{device.name}</strong><span>{device.id} · {device.location}</span></div>
            <div className="device-state"><span className={`status-pill ${device.status === 'Online' ? 'success' : 'maintenance'}`}><span />{device.status}</span><small>{device.lastSeen}</small></div>
          </div>
        )) : <p className="device-empty">No devices match your search.</p>}
      </div>
      <button className="device-footer-link" type="button">View device management <ArrowUpRight size={15} /></button>
    </Card>
  )
}
