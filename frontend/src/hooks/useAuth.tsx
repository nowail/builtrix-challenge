import React, { createContext, useContext, useState } from 'react'
import { login, getProfile } from '../api/client'

type AuthCtx = {
  token: string | null
  email: string | null
  profile: any | null
  signin: (email: string, password: string) => Promise<boolean>
  signout: () => void
}

const Ctx = createContext<AuthCtx>(null!)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [profile, setProfile] = useState<any | null>(null)

  const signin = async (email_: string, password: string) => {
    const res = await login(email_, password)
    setToken(res.access_token)
    setEmail(email_)
    const p = await getProfile(email_)
    setProfile(p)
    return true
  }
  const signout = () => { setToken(null); setEmail(null); setProfile(null) }

  return <Ctx.Provider value={{ token, email, profile, signin, signout }}>{children}</Ctx.Provider>
}

export function useAuth() { return useContext(Ctx) }
