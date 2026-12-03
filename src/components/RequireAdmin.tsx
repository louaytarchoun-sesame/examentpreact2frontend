import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

export default function RequireAdmin() {
  const { user, initialized } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (!initialized) return <main className="page-container text-secondary">Vérification de la session…</main>
  if (!user) return <Navigate replace state={{ from: location }} to="/login" />
  if (typeof user.role !== 'object' || user.role.name !== 'Admin') return <Navigate replace to="/home" />

  return <Outlet />
}