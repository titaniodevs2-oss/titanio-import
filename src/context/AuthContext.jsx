import { createContext, useContext, useState, useCallback } from "react"
import { STORAGE_KEYS } from "@/lib/constants"
import { getItem, setItem, removeItem, getCollection, findById } from "@/lib/storage"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getItem(STORAGE_KEYS.session, null))

  const user = session ? findById(STORAGE_KEYS.users, session.userId) : null

  const login = useCallback((username, password) => {
    const users = getCollection(STORAGE_KEYS.users)
    const found = users.find(
      (u) => u.username === username && u.password === password,
    )
    if (!found) {
      return { ok: false, error: "Usuario o contraseña incorrectos." }
    }
    const newSession = { userId: found.id, role: found.role }
    setItem(STORAGE_KEYS.session, newSession)
    setSession(newSession)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    removeItem(STORAGE_KEYS.session)
    setSession(null)
  }, [])

  const value = {
    session,
    user,
    role: session?.role ?? null,
    isAuthenticated: !!session,
    isAdmin: session?.role === "admin",
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>")
  return ctx
}
