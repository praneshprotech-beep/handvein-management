import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import Footer from './components/layout/Footer'
import Dashboard from './pages/Dashboard'
import UserRegistration from './pages/UserRegistration'
import AccountRegistration from './pages/AccountRegistration'
import Login from './pages/Login'
import UserManagement from './pages/UserManagement'
import Verification from './pages/Verification'
import Settings from './pages/Settings'
import MenuMessage from './pages/MenuMessage'
import TaskAttachments from './pages/TaskAttachments'
import AiChat from './components/AiChat'
import { authApi, usersApi } from './api'
import './reference.css'

function RequireAuth({ authStatus }) {
  const location = useLocation()
  if (authStatus === 'loading') {
    return <main className="auth-page"><p role="status">Checking your secure session...</p></main>
  }
  if (authStatus !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

function RequireRole({ currentAccount, role, children }) {
  if (currentAccount?.role !== role) {
    return <Navigate to="/" replace />
  }
  return children
}

function AppLayout({
  users,
  usersError,
  isLoadingUsers,
  currentAccount,
  onLogout,
  onUserCreate,
  onUserUpdate,
  onUserDelete,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
        currentAccount={currentAccount}
      />
      {mobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <div className="app-main">
        <Navbar
          onOpenMenu={() => setMobileMenuOpen(true)}
          onLogout={onLogout}
          currentAccount={currentAccount}
        />
        {usersError && <p className="storage-warning" role="alert">{usersError}</p>}
        <Outlet context={{ users, searchQuery, setSearchQuery, isLoadingUsers, onUserCreate, onUserUpdate, onUserDelete }} />
        <Footer />
      </div>
    </div>
  )
}

function App() {
  const [users, setUsers] = useState([])
  const [usersError, setUsersError] = useState('')
  const [userLoadStatus, setUserLoadStatus] = useState('idle')
  const [authStatus, setAuthStatus] = useState('loading')
  const [currentAccount, setCurrentAccount] = useState(null)
  const [authError, setAuthError] = useState('')
  const isLoadingUsers = authStatus === 'authenticated' && userLoadStatus === 'loading'

  useEffect(() => {
    document.title = 'Hand Vein Biometric Management System'
  }, [])

  useEffect(() => {
    let active = true

    authApi.me()
      .then(({ data }) => {
        if (!active) return
        setCurrentAccount(data.account)
        setUserLoadStatus('loading')
        setAuthStatus('authenticated')
        setAuthError('')
      })
      .catch((error) => {
        if (!active) return
        setCurrentAccount(null)
        setAuthStatus('unauthenticated')
        if (error.status !== 401) setAuthError(error.message)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (authStatus !== 'authenticated') return undefined

    let active = true
    usersApi.list()
      .then(({ data }) => {
        if (!active) return
        setUsers(data)
        setUsersError('')
        setUserLoadStatus('loaded')
      })
      .catch((error) => {
        if (!active) return
        setUsersError(error.message)
        setUserLoadStatus('failed')
      })

    return () => {
      active = false
    }
  }, [authStatus])

  function onUsersChange(nextUsers) {
    setUsers(nextUsers)
    return true
  }

  async function onUserCreate(user) {
    const { data } = await usersApi.create(user)
    const nextUsers = [...users, data]
    onUsersChange(nextUsers)
    return data
  }

  async function onUserUpdate(registrationId, updates) {
    const { data } = await usersApi.update(registrationId, updates)
    const nextUsers = users.map((user) => (
      user.registrationId === registrationId ? data : user
    ))
    onUsersChange(nextUsers)
    return data
  }

  async function onUserDelete(registrationId) {
    await usersApi.remove(registrationId)
    const nextUsers = users.filter((user) => user.registrationId !== registrationId)
    onUsersChange(nextUsers)
  }

  async function onLogin(credentials) {
    const { data } = await authApi.login(credentials)
    setUsers([])
    setUserLoadStatus('loading')
    setUsersError('')
    setCurrentAccount(data.account)
    setAuthStatus('authenticated')
    setAuthError('')
  }

  async function onLogout() {
    await authApi.logout()
    setUsers([])
    setUserLoadStatus('idle')
    setUsersError('')
    setCurrentAccount(null)
    setAuthStatus('unauthenticated')
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={authStatus === 'authenticated'
          ? <Navigate to="/" replace />
          : <Login onLogin={onLogin} authError={authError} />}
      />
      <Route
        path="/account/register"
        element={<AccountRegistration onRegister={(account) => authApi.register(account)} />}
      />
      <Route
        element={<RequireAuth authStatus={authStatus} />}
      >
        <Route
          element={(
            <AppLayout
              users={users}
              usersError={usersError}
              isLoadingUsers={isLoadingUsers}
              currentAccount={currentAccount}
              onLogout={onLogout}
              onUserCreate={onUserCreate}
              onUserUpdate={onUserUpdate}
              onUserDelete={onUserDelete}
            />
          )}
        >
          <Route index element={<Dashboard />} />
          <Route path="register" element={(
            <RequireRole currentAccount={currentAccount} role="admin">
              <UserRegistration />
            </RequireRole>
          )} />
          <Route path="users" element={(
            <RequireRole currentAccount={currentAccount} role="admin">
              <UserManagement />
            </RequireRole>
          )} />
          <Route path="verification" element={<Verification />} />
          <Route path="settings" element={<Settings />} />
          <Route path="file" element={<TaskAttachments />} />
          <Route path="ai" element={<AiChat />} />
          <Route path="edit" element={<MenuMessage title="Edit Management" message="Use User Management to review or remove registered Hand Vein profiles." />} />
          <Route path="help" element={<MenuMessage title="Help" message="Register a user, manage profiles, or try a simulated verification." />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
