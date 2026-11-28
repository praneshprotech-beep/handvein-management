import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import Footer from './components/layout/Footer'
import Dashboard from './pages/Dashboard'
import UserRegistration from './pages/UserRegistration'
import UserManagement from './pages/UserManagement'
import Verification from './pages/Verification'
import Settings from './pages/Settings'
import MenuMessage from './pages/MenuMessage'
import { usersApi } from './api'
import './reference.css'

const USERS_STORAGE_KEY = 'handvein.registeredUsers'

function readRegisteredUsers() {
  try {
    const storedUsers = window.localStorage.getItem(USERS_STORAGE_KEY)
    if (!storedUsers) return []

    const parsedUsers = JSON.parse(storedUsers)
    if (!Array.isArray(parsedUsers) || parsedUsers.some((user) => (
      !user
      || typeof user.fullName !== 'string'
      || typeof user.registrationId !== 'string'
      || typeof user.email !== 'string'
      || typeof user.phoneNumber !== 'string'
      || typeof user.handSelection !== 'string'
    ))) {
      throw new TypeError('Stored registered users must be an array.')
    }
    return parsedUsers
  } catch (error) {
    console.error('Unable to read saved Hand Vein users from localStorage.', error)
    return []
  }
}

function AppLayout({ users, onUsersChange, storageError, isLoadingUsers, onUserCreate, onUserUpdate, onUserDelete }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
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
        />
        {storageError && <p className="storage-warning" role="alert">{storageError}</p>}
        <Outlet context={{ users, onUsersChange, searchQuery, setSearchQuery, isLoadingUsers, onUserCreate, onUserUpdate, onUserDelete }} />
        <Footer />
      </div>
    </div>
  )
}

function App() {
  const [users, setUsers] = useState(readRegisteredUsers)
  const [storageError, setStorageError] = useState('')
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)

  useEffect(() => {
    document.title = 'Hand Vein Biometric Management System'
  }, [])

  useEffect(() => {
    let active = true

    usersApi.list()
      .then(({ data }) => {
        if (!active) return
        setUsers(data)
        window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(data))
        setStorageError('')
      })
      .catch((error) => {
        if (!active) return
        console.warn('Hand Vein API is unavailable. Showing browser-saved users.', error)
        setStorageError('The API is unavailable. Showing users saved in this browser.')
      })
      .finally(() => {
        if (active) setIsLoadingUsers(false)
      })

    return () => {
      active = false
    }
  }, [])

  function onUsersChange(nextUsers) {
    try {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers))
      setUsers(nextUsers)
      setStorageError('')
      return true
    } catch (error) {
      console.error('Unable to save Hand Vein users to localStorage.', error)
      setStorageError('Your changes could not be saved in this browser. Check available storage and try again.')
      return false
    }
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

  return (
    <Routes>
      <Route
        element={
          <AppLayout
            users={users}
            onUsersChange={onUsersChange}
            storageError={storageError}
            isLoadingUsers={isLoadingUsers}
            onUserCreate={onUserCreate}
            onUserUpdate={onUserUpdate}
            onUserDelete={onUserDelete}
          />
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="register" element={<UserRegistration />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="verification" element={<Verification />} />
        <Route path="settings" element={<Settings />} />
        <Route path="file" element={<MenuMessage title="File Management" message="Hand Vein user profiles are stored in this browser." />} />
        <Route path="edit" element={<MenuMessage title="Edit Management" message="Use User Management to review or remove registered Hand Vein profiles." />} />
        <Route path="help" element={<MenuMessage title="Help" message="Register a user, manage profiles, or try a simulated verification." />} />
        <Route path="login" element={<MenuMessage title="Login" message="Authentication is not connected in this Hand Vein demo." />} />
        <Route path="logout" element={<MenuMessage title="Logout" message="Authentication is not connected in this Hand Vein demo." />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
