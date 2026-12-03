import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

export default function RequireClient() {
  const { user, initialized } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (!initialized) return <p className="page-container">Chargement du compte…</p>
  if (!user) return <Navigate replace to="/login" state={{ from: location }} />
  const roleName = typeof user.role === 'string' ? user.role : user.role.name
  if (roleName !== 'Client') return <Navigate replace to="/dashboard-admin" />
  return <Outlet />
}