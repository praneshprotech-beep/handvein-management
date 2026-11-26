import { useEffect, useState } from 'react'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import Footer from './components/layout/Footer'
import Dashboard from './pages/Dashboard'
import Counter from './components/dashboard/Counter'
import Login from './components/dashboard/Login'
import UserInput from './components/dashboard/UserInput'
import './reference.css'

function App() {
  const [activeSection, setActiveSection] = useState('Dashboard')

  useEffect(() => {
    document.title = 'VeinSight | Biometric Management'
  }, [])

  return (
    <div className="reference-app">
      <Navbar />
      <div className="reference-workspace">
        <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />
        <main className="reference-main">
          <Dashboard activeSection={activeSection} />
          <Counter />
          <Login />
          <UserInput />
        </main>
      </div>
      <Footer />
    </div>
  )
}

export default App
