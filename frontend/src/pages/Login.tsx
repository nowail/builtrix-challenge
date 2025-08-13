import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { signin } = useAuth()
  const [email, setEmail] = useState('demo@user.dev')
  const [password, setPassword] = useState('demo')
  const [err, setErr] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await signin(email, password) } catch { setErr('Login failed') }
  }

  return (
    <div style={{ display:'grid', placeItems:'center', height:'100vh' }}>
      <form className="card" style={{ width:360 }} onSubmit={submit}>
        <h3>Sign in</h3>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />
        <button className="primary">Continue</button>
        {err && <div style={{color:'#fca5a5'}}>{err}</div>}
      </form>
    </div>
  )
}
