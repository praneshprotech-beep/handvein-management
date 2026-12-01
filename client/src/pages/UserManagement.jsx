import { useMemo, useState } from 'react'
import { Pencil, Search, Trash2, UserRound, UserRoundPlus } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import HandVeinRegistrationForm from '../components/forms/HandVeinRegistrationForm'

export default function UserManagement() {
  const { users, onUserDelete, onUserUpdate, searchQuery, setSearchQuery } = useOutletContext()
  const [selectedId, setSelectedId] = useState('')
  const [editingId, setEditingId] = useState('')
  const query = searchQuery.trim().toLowerCase()
  const filteredUsers = useMemo(() => users.filter((user) => (
    `${user.fullName} ${user.registrationId} ${user.email} ${user.phoneNumber}`
      .toLowerCase()
      .includes(query)
  )), [users, query])
  const selectedUser = users.find((user) => user.registrationId === selectedId)
  const editingUser = users.find((user) => user.registrationId === editingId)

  async function deleteUser(registrationId) {
    try {
      await onUserDelete(registrationId)
      if (selectedId === registrationId) setSelectedId('')
    } catch (error) {
      window.alert(error.message || 'The user could not be deleted.')
    }
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading page-heading-row">
          <div><span className="eyebrow"><span className="eyebrow-line" /> ENROLLED PROFILES</span><h1>User Management</h1><p>Find, view, or delete a registered user.</p></div>
          <Link className="button button-primary" to="/register"><UserRoundPlus size={15} /> Register user</Link>
        </div>
        <section className="card management-card">
          <div className="management-toolbar">
            <div><h2>Registered users <span className="count-badge">{users.length}</span></h2><p>Users stored in MongoDB.</p></div>
            <label className="management-search">
              <Search size={15} aria-hidden="true" />
              <input aria-label="Search registered users" placeholder="Search registered users..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
            </label>
          </div>
          <div className="table-scroll">
            <table className="users-table management-table">
              <thead><tr><th>User</th><th>Registration ID</th><th>Phone</th><th>Hand</th><th>Age</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredUsers.length ? filteredUsers.map((user) => (
                  <tr key={user.registrationId}>
                    <td><div className="table-user"><span className="user-avatar blue">{user.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span><strong>{user.fullName}</strong><small>{user.email}</small></span></div></td>
                    <td className="user-id">{user.registrationId}</td>
                    <td>{user.phoneNumber}</td>
                    <td>{user.handSelection}</td>
                    <td>{user.age}</td>
                    <td>
                      <div className="management-actions">
                        <button className="details-button" type="button" onClick={() => setSelectedId(user.registrationId)}>View details</button>
                        <button className="details-button" type="button" onClick={() => { setEditingId(user.registrationId); setSelectedId('') }}><Pencil size={14} /> Edit</button>
                        <button className="delete-button" type="button" aria-label={`Delete ${user.fullName}`} onClick={() => deleteUser(user.registrationId)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td className="empty-row" colSpan="6">{users.length ? 'No registered users match your search.' : 'No users have been registered yet.'}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {!users.length && (
            <div className="empty-management">
              <UserRound size={20} />
              <p>Register a user to begin managing hand vein profiles.</p>
              <Link to="/register">Go to user registration</Link>
            </div>
          )}
        </section>

        {selectedUser && (
          <section className="card user-details-card" aria-live="polite">
            <div className="management-toolbar">
              <div><h2>User details</h2><p>Details for {selectedUser.fullName}.</p></div>
              <Button variant="secondary" onClick={() => setSelectedId('')}>Close</Button>
            </div>
            <dl className="user-details-grid">
              <div><dt>Full name</dt><dd>{selectedUser.fullName}</dd></div>
              <div><dt>Registration ID</dt><dd>{selectedUser.registrationId}</dd></div>
              <div><dt>Email</dt><dd>{selectedUser.email}</dd></div>
              <div><dt>Phone</dt><dd>{selectedUser.phoneNumber}</dd></div>
              <div><dt>Age / Gender</dt><dd>{selectedUser.age} / {selectedUser.gender}</dd></div>
              <div><dt>Enrolled hand</dt><dd>{selectedUser.handSelection}</dd></div>
              <div><dt>Purpose</dt><dd>{selectedUser.enrollmentPurpose}</dd></div>
            </dl>
          </section>
        )}
        {editingUser && (
          <section className="card feature-card user-edit-card">
            <HandVeinRegistrationForm
              key={editingUser.registrationId}
              users={users}
              initialValues={editingUser}
              onRegister={(updates) => onUserUpdate(editingUser.registrationId, updates)}
              onCancel={() => setEditingId('')}
            />
          </section>
        )}
      </div>
    </main>
  )
}
