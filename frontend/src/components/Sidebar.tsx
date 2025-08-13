import React from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Sidebar({ page, setPage }: { page: string, setPage: (p: string) => void }) {
  const { profile, signout } = useAuth()
  return (
    <aside className="sidebar">
      <h3>Builtrix</h3>
      <button onClick={() => setPage('dashboard')}>Dashboard</button>
      <button onClick={() => setPage('profile')}>User Profile</button>
      <div style={{marginTop:'auto'}}>
        <div className="legend">{profile?.first_name} {profile?.last_name}</div>
        <button onClick={signout}>Logout</button>
      </div>
    </aside>
  )
}
