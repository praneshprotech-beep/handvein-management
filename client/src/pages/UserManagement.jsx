import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import HandVeinRegistrationForm from '../components/forms/HandVeinRegistrationForm'

export default function UserManagement() {
  const {
    users,
    usersError,
    isLoadingUsers,
    onUserDelete,
    onUserUpdate,
    searchQuery,
    setSearchQuery,
  } = useOutletContext()
  const [selectedId, setSelectedId] = useState('')
  const [editingId, setEditingId] = useState('')
  const [handFilter, setHandFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const query = searchQuery.trim().toLowerCase()
  const pageSize = 8
  const filteredUsers = useMemo(() => users
    .filter((user) => (
      `${user.fullName} ${user.email} ${user.phoneNumber}`
        .toLowerCase()
        .includes(query)
    ))
    .filter((user) => handFilter === 'all' || user.handSelection === handFilter)
    .sort((a, b) => {
      if (sortOrder === 'name') return a.fullName.localeCompare(b.fullName)
      const difference = new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      return sortOrder === 'oldest' ? -difference : difference
    }), [users, query, handFilter, sortOrder])
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const displayedPage = Math.min(currentPage, pageCount)
  const pageUsers = filteredUsers.slice((displayedPage - 1) * pageSize, displayedPage * pageSize)
  const selectedUser = users.find((user) => user.registrationId === selectedId)
  const editingUser = users.find((user) => user.registrationId === editingId)

  async function deleteUser(registrationId) {
    const user = users.find((entry) => entry.registrationId === registrationId)
    if (!user || !window.confirm(`Permanently delete ${user.fullName}?`)) return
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
          <div><h1>Identity Archive</h1><p>Search, inspect, and manage profiles from your connected database.</p></div>
          <Link className="button button-primary" to="/register">New registration</Link>
        </div>
        <section className="card management-card identity-archive">
          <div className="management-toolbar">
            <div><h2>Registered identities <span className="count-badge">{isLoadingUsers || usersError ? '—' : users.length}</span></h2><p>Actual user profiles returned by the Hand Vein API.</p></div>
            <label className="management-search">
              <input aria-label="Search registered users" placeholder="Search registered users..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
            </label>
          </div>
          <div className="records-toolbar">
            <label>Hand enrolled
              <select value={handFilter} onChange={(event) => { setHandFilter(event.target.value); setCurrentPage(1) }}>
                <option value="all">All hands</option><option value="Left">Left hand</option><option value="Right">Right hand</option><option value="Both">Both hands</option>
              </select>
            </label>
            <label>Sort by
              <select value={sortOrder} onChange={(event) => { setSortOrder(event.target.value); setCurrentPage(1) }}>
                <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
          <div className="table-scroll">
            <table className="users-table management-table">
            <thead><tr><th>Name</th><th>Registered</th><th>Phone</th><th>Hand</th><th>Verification</th><th>Actions</th></tr></thead>
              <tbody>
                {pageUsers.length ? pageUsers.map((user) => (
                  <tr key={user.registrationId} className={selectedId === user.registrationId ? 'is-selected' : undefined}>
                    <td><div className="table-user"><span className="user-avatar blue">{user.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span><strong>{user.fullName}</strong><small>{user.email}</small></span></div></td>
                    <td className="registered-date">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</td>
                    <td>{user.phoneNumber}</td>
                    <td>{user.handSelection}</td>
                    <td><span className={`status-pill ${user.verificationStatus === 'Verified' ? 'success' : user.verificationStatus === 'Rejected' ? 'failed' : 'pending'}`}>{user.verificationStatus || 'Pending'}</span></td>
                    <td>
                      <div className="management-actions">
                        <button className="details-button" type="button" onClick={() => setSelectedId(user.registrationId)}>View details</button>
                        <button className="details-button" type="button" onClick={() => { setEditingId(user.registrationId); setSelectedId('') }}>Edit</button>
                        <button className="delete-button" type="button" onClick={() => deleteUser(user.registrationId)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td className="empty-row" colSpan="6">{isLoadingUsers ? 'Loading registered users…' : usersError ? 'User profiles could not be loaded.' : users.length ? 'No registered users match these filters.' : 'No users have been registered yet.'}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {!users.length && !isLoadingUsers && !usersError && (
            <div className="empty-management">
              <p>Register a user to begin managing hand vein profiles.</p>
              <Link to="/register">Go to user registration</Link>
            </div>
          )}
          {filteredUsers.length > 0 && (
            <div className="records-pagination">
              <span>Showing <strong>{(displayedPage - 1) * pageSize + 1}–{Math.min(displayedPage * pageSize, filteredUsers.length)}</strong> of <strong>{filteredUsers.length}</strong></span>
              <div>
                <button type="button" disabled={displayedPage === 1} onClick={() => setCurrentPage(displayedPage - 1)}>Previous</button>
                <span>Page {displayedPage} of {pageCount}</span>
                <button type="button" disabled={displayedPage === pageCount} onClick={() => setCurrentPage(displayedPage + 1)}>Next</button>
              </div>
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
              <div><dt>Email</dt><dd>{selectedUser.email}</dd></div>
              <div><dt>Phone</dt><dd>{selectedUser.phoneNumber}</dd></div>
              <div><dt>Age / Gender</dt><dd>{selectedUser.age} / {selectedUser.gender}</dd></div>
              <div><dt>Enrolled hand</dt><dd>{selectedUser.handSelection}</dd></div>
              <div><dt>Purpose</dt><dd>{selectedUser.enrollmentPurpose}</dd></div>
              <div><dt>Biometric image</dt><dd>Not collected by the current API.</dd></div>
              <div><dt>Verification status</dt><dd>{selectedUser.verificationStatus || 'Pending'} — manual review status; no scanner verification is performed.</dd></div>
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
