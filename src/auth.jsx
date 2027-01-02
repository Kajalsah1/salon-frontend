import { createContext, useContext, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api } from './api'

const AuthContext = createContext(null)

function loadUser() {
  try { return JSON.parse(localStorage.getItem('velvet_user')) } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)

  function save({ token, user }) {
    try {
      localStorage.setItem('velvet_token', token)
      localStorage.setItem('velvet_user', JSON.stringify(user))
    } catch { /* storage unavailable */ }
    setUser(user)
    return user
  }

  const login = async (email, password) =>
    save(await api('/auth/login', { method: 'POST', body: { email, password } }))

  const register = async (name, email, password) =>
    save(await api('/auth/register', { method: 'POST', body: { name, email, password } }))

  function logout() {
    try {
      localStorage.removeItem('velvet_token')
      localStorage.removeItem('velvet_user')
    } catch { /* storage unavailable */ }
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

// Wrap pages that need login (admin / staff = only that role)
export function RequireAuth({ children, admin = false, staff = false }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  if (staff && user.role !== 'staff') return <Navigate to="/" replace />
  return children
}
