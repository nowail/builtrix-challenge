import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
export const api = axios.create({ baseURL })

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password })
  return data as { access_token: string; token_type: string }
}

export async function getProfile(email: string) {
  const { data } = await api.get('/profile', { params: { email } })
  return data
}

export async function getBuildings() {
  const { data } = await api.get('/buildings')
  return data
}

export async function getMonthly(year: number, cpe: string) {
  const { data } = await api.get('/charts/monthly', { params: { year, cpe } })
  return data
}
export async function getDaily(year: number, month: number, cpe: string) {
  const { data } = await api.get('/charts/daily', { params: { year, month, cpe } })
  return data
}
export async function getQuarterHour(date: string, cpe: string) {
  const { data } = await api.get('/charts/quarterhour', { params: { date_: date, cpe } })
  return data
}
export async function getBreakdown(params: { year: number; month?: number; day?: number; cpe: string }) {
  const { data } = await api.get('/charts/breakdown', { params })
  return data
}

export async function getAvailableYears() {
  const { data } = await api.get('/filters/years')
  return data as { years: number[]; latest: number | null }
}
