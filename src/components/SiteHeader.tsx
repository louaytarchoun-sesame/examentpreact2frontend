import { useEffect, useState } from 'react'
import { LogOut, Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import type { Category } from '../models/Category'
import { authService } from '../services/authService'
import { categoryService } from '../services/categoryService'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { loggedOut } from '../store/authSlice'
import { selectCartCount } from '../store/cartSlice'

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const user = useAppSelector((state) => state.auth.user)
  const cartCount = useAppSelector(selectCartCount)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    categoryService.getCategories()
      .then((result) => { if (active) setCategories(result) })
      .catch(() => {})
    return () => { active = false }
  }, [])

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
    <header className="site-header Cinzel">
      <div className="bgc delivery-strip">FRAIS DE PORT OFFERTS À PARTIR DE 80 DINARS</div>
      <div className="container-fluid site-header-main">
        <button aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} className="site-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} type="button">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link aria-label="Hijabify, accueil" className="site-logo-link" to="/home">
          <img alt="Hijabify" className="site-logo" src="/images/logo.jpg" />
        </Link>
        <div className="site-header-actions">
          {user ? (
            <>
              {typeof user.role === 'object' && user.role.name === 'Admin' && <Link aria-label="Administration" className="site-icon-link" title="Administration" to="/dashboard-admin"><UserRound size={23} strokeWidth={1.5} /></Link>}
              {typeof user.role === 'object' && user.role.name === 'Client' && <Link aria-label="Mon compte" className="site-icon-link" title="Mon compte" to="/profile"><UserRound size={23} strokeWidth={1.5} /></Link>}
              <span className="site-user-name">{user.fullname || user.username}</span>
              <button aria-label="Déconnexion" className="site-icon-link site-logout-button" onClick={handleLogout} title="Déconnexion" type="button"><LogOut size={21} strokeWidth={1.5} /></button>
            </>
          ) : (
            <Link aria-label="Connexion" className="site-icon-link" to="/login" title="Connexion"><UserRound size={23} strokeWidth={1.5} /></Link>
          )}
          <Link aria-label={`Panier${cartCount ? `, ${cartCount} articles` : ''}`} className="site-icon-link cart-header-link" to="/panier" title="Panier">
            <ShoppingBag size={22} strokeWidth={1.5} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>
        </div>
      </div>
      <nav aria-label="Navigation principale" className={`site-nav ${menuOpen ? 'is-open' : ''}`}>
        <NavLink onClick={() => setMenuOpen(false)} to="/home">Accueil</NavLink>
        <NavLink onClick={() => setMenuOpen(false)} to="/categorie/tous">Tous les produits</NavLink>
        {categories.map((category) => (
          <NavLink key={category._id} onClick={() => setMenuOpen(false)} to={`/categorie/${encodeURIComponent(category.name)}`}>
            {category.name}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}