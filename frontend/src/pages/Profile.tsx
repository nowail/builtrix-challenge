import React from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Profile(){
  const { profile, email } = useAuth()
  if(!profile) return null
  return (
    <div className="card">
      <h3>User Profile</h3>
      <div>First name: {profile.first_name}</div>
      <div>Last name: {profile.last_name}</div>
      <div>Email: {profile.email}</div>
      <div style={{marginTop:8}}>Avatar: <span className="avatar">{profile.avatar}</span></div>
    </div>
  )
}
