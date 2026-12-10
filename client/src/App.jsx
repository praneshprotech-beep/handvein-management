import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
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
import VerificationHistory from './pages/VerificationHistory'
import Analytics from './pages/Analytics'
import MenuMessage from './pages/MenuMessage'
import TaskAttachments from './pages/TaskAttachments'
import AiChat from './components/AiChat'
import { API_BASE_URL, authApi, usersApi } from './api'
import './App.css'
import './veinx.css'

function RequireAuth({ authStatus }) {
  const location = useLocation()
  if (authStatus === 'loading') {
    return <main className="auth-page auth-loading-page"><p role="status">Checking your secure session…</p></main>
  }
  if (authStatus !== 'authenticated') {
    return <Navigate to="/account/register" replace state={{ from: location }} />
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
  connectionStatus,
  onLogout,
  onUserCreate,
  onUserUpdate,
  onUserDelete,
  onVerificationStatusChange,
  recordsRevision,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
        currentAccount={currentAccount}
        connectionStatus={connectionStatus}
        onLogout={onLogout}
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
          connectionStatus={connectionStatus}
        />
        {usersError && <p className="storage-warning" role="alert">{usersError}</p>}
        <Outlet context={{
          users,
          usersError,
          searchQuery,
          setSearchQuery,
          isLoadingUsers,
          currentAccount,
          connectionStatus,
          onUserCreate,
          onUserUpdate,
          onUserDelete,
          onVerificationStatusChange,
          recordsRevision,
        }} />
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
  const [connectionStatus, setConnectionStatus] = useState('connecting')
  const [recordsRevision, setRecordsRevision] = useState(0)
  const isLoadingUsers = authStatus === 'authenticated' && userLoadStatus === 'loading'

  useEffect(() => {
    document.title = 'VEINX | Biometric Intelligence'
  }, [])

  useEffect(() => {
    const socket = io(API_BASE_URL || window.location.origin, { withCredentials: true })

    function handleConnect() {
      setConnectionStatus('connected')
      setRecordsRevision((revision) => revision + 1)
    }

    function handleDisconnect() {
      setConnectionStatus('disconnected')
    }

    function handleRecordsChanged() {
      setRecordsRevision((revision) => revision + 1)
    }

    function handleConnectError() {
      setConnectionStatus('disconnected')
      console.error('Unable to connect to the Hand Vein realtime server.')
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('records:changed', handleRecordsChanged)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('records:changed', handleRecordsChanged)
      socket.disconnect()
    }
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
  }, [authStatus, recordsRevision])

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

  async function onVerificationStatusChange(registrationId, verificationStatus) {
    const { data } = await usersApi.setVerificationStatus(registrationId, verificationStatus)
    const nextUsers = users.map((user) => (
      user.registrationId === registrationId ? data : user
    ))
    onUsersChange(nextUsers)
    return data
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
          : <Login
            onLogin={onLogin}
            authError={authError}
            connectionStatus={connectionStatus}
          />}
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
              connectionStatus={connectionStatus}
              onLogout={onLogout}
              onUserCreate={onUserCreate}
              onUserUpdate={onUserUpdate}
              onUserDelete={onUserDelete}
              onVerificationStatusChange={onVerificationStatusChange}
              recordsRevision={recordsRevision}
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
          <Route path="history" element={<VerificationHistory />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="file" element={<TaskAttachments />} />
          <Route path="ai" element={<AiChat />} />
          <Route path="edit" element={<MenuMessage title="Edit Management" message="Use User Management to review or remove registered Hand Vein profiles." />} />
          <Route path="help" element={<MenuMessage title="Help" message="Register a user, manage profiles, or review scanner availability. Biometric matching requires a connected scanner and backend verification service." />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
