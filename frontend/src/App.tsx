import { useState } from 'react'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'

function Shell(){
  const { token } = useAuth()
  const [page, setPage] = useState('dashboard')
  if(!token) return <Login />
  return (
    <div className="app">
      <Sidebar page={page} setPage={setPage} />
      <main>
        <div className="header"><strong>Dashboard</strong></div>
        <div className="content">
          {page === 'dashboard' && <Dashboard />}
          {page === 'profile' && <Profile />}
        </div>
      </main>
    </div>
  )
}

export default function App(){
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}
