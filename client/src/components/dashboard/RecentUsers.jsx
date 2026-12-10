import { ArrowUpRight, MoreHorizontal, UserRoundPlus } from 'lucide-react'
import { Card } from '../ui/Card'

export default function RecentUsers({ users, onViewAll, onAddUser }) {
  return (
    <Card className="table-card">
      <div className="panel-heading">
        <div><h2>Recent user registrations</h2><p>Latest users added to the system</p></div>
        <button className="text-link" type="button" onClick={onViewAll}>View all <ArrowUpRight size={15} /></button>
      </div>
      <div className="table-scroll">
        <table className="users-table">
          <thead><tr><th>User</th><th>User ID</th><th>Registered</th><th>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {users.length ? users.map((user) => (
              <tr key={user.id}>
                <td><div className="table-user"><span className={`user-avatar ${user.color}`}>{user.initials}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></div></td>
                <td className="user-id">{user.id}</td>
                <td className="registered-date">{user.date}</td>
                <td><span className={`status-pill ${user.status === 'Verified' ? 'success' : 'pending'}`}><span />{user.status}</span></td>
                <td><button className="row-menu" type="button" aria-label={`More options for ${user.name}`}><MoreHorizontal size={18} /></button></td>
              </tr>
            )) : <tr><td className="empty-row" colSpan="5">No users match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="panel-footer">
        <span>Showing <strong>{users.length}</strong> recent users</span>
        <button className="footer-link" type="button" onClick={onAddUser}><UserRoundPlus size={15} /> Add user</button>
      </div>
    </Card>
  )
}
