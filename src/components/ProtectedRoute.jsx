import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"

// Envuelve rutas privadas: sin sesión activa, redirige a /login.
export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />
  }
  return children
}
