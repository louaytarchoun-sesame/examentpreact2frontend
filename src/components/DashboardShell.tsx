import { ArrowLeft, CalendarDays, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { useAppDispatch } from '../store/hooks'
import { loggedOut } from '../store/authSlice'

interface DashboardLink {
  to: string
  label: string
  end?: boolean
}

interface DashboardShellProps {
  title: string
  links: DashboardLink[]
}

export default function DashboardShell({ title, links }: DashboardShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await authService.logout()
    } catch {
      // Clear local auth even if the server is unreachable.
    } finally {
      window.sessionStorage.removeItem('authUser')
      dispatch(loggedOut())
      navigate('/home')
    }
  }

  return (
    <div className="dashboard-app">
      {menuOpen && <button aria-label="Close navigation" className="dashboard-scrim" onClick={() => setMenuOpen(false)} type="button" />}
      <aside aria-label={`${title} navigation`} className={`dashboard-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <Link className="dashboard-brand" to="/dashboard-admin/users">
          <span className="dashboard-brand-mark"><LayoutDashboard aria-hidden="true" size={20} /></span>
          <span><strong>Hijabify</strong><small>Administration</small></span>
        </Link>
        <div className="dashboard-nav-label">Gestion</div>
        <nav className="dashboard-nav">
          {links.map((link) => <NavLink end={link.end} key={link.to} onClick={() => setMenuOpen(false)} to={link.to}>{link.label}</NavLink>)}
        </nav>
        <div className="dashboard-sidebar-bottom">
          <Link to="/" onClick={() => setMenuOpen(false)}><ArrowLeft aria-hidden="true" size={17} />Retour à la boutique</Link>
          <button onClick={handleLogout} type="button"><LogOut aria-hidden="true" size={17} />Déconnexion</button>
        </div>
      </aside>
      <div className="dashboard-main-shell">
        <header className="dashboard-topbar">
          <button aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} className="dashboard-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} type="button">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="dashboard-topbar-title"><span className="dashboard-eyebrow">Espace de gestion</span><h1>{title}</h1></div>
          <label className="dashboard-date" htmlFor="dashboard-date"><CalendarDays aria-hidden="true" size={17} /><input id="dashboard-date" type="date" /></label>
        </header>
        <main className="dashboard-content"><Outlet /></main>
      </div>
    </div>
  )
}