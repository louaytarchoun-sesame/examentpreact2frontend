import { useEffect } from 'react'
import { Provider } from 'react-redux'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import DashboardShell from './components/DashboardShell.tsx'
import RequireAdmin from './components/RequireAdmin.tsx'
import SiteFooter from './components/SiteFooter.tsx'
import SiteHeader from './components/SiteHeader.tsx'
import RequireClient from './components/RequireClient.tsx'
import AddProductPage from './pages/dashboard/AddProductPage.tsx'
import AdminCategoriesPage from './pages/dashboard/AdminCategoriesPage.tsx'
import AdminRequestsPage from './pages/dashboard/AdminRequestsPage.tsx'
import AdminUsersPage from './pages/dashboard/AdminUsersPage.tsx'
import ArticlePage from './pages/client/ArticlePage.tsx'
import CartPage from './pages/client/CartPage.tsx'
import CheckoutPage from './pages/client/CheckoutPage.tsx'
import CategoryPage from './pages/client/CategoryPage.tsx'
import CommandDetailsPage from './pages/client/CommandDetailsPage.tsx'
import HomePage from './pages/client/HomePage.tsx'
import LoginPage from './pages/client/LoginPage.tsx'
import NotFoundPage from './pages/client/NotFoundPage.tsx'
import ProfilePage from './pages/client/ProfilePage.tsx'
import AdminOrdersPage from './pages/dashboard/AdminOrdersPage.tsx'
import AdminProductsPage from './pages/dashboard/AdminProductsPage.tsx'
import SignupPage from './pages/client/SignupPage.tsx'
import UpdateProductPage from './pages/client/UpdateProductPage.tsx'
import { store } from './store/store'
import { useAppDispatch } from './store/hooks'
import { authInitialized, type AuthUser } from './store/authSlice'
import { userService } from './services/userService'

interface AdminLink {
  to: string
  label: string
}

const adminLinks: AdminLink[] = [
  { to: 'users', label: 'Clients' },
  { to: 'ordres', label: 'Commandes' },
  { to: 'produits', label: 'Produits' },
  { to: 'categories', label: 'Catégories' },
  { to: 'ajouterproduit', label: 'Ajouter produit' },
  { to: 'demandes', label: 'Demandes' },
]

function StorefrontLayout() {
  return (
    <div className="storefront-shell">
      <SiteHeader />
      <main className="storefront-main"><Outlet /></main>
      <SiteFooter />
    </div>
  )
}

function AuthBootstrap() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    let active = true
    userService.getUser()
      .then((user) => {
        if (!active) return
        const { password: _password, ...safeUser } = user
        window.sessionStorage.setItem('authUser', JSON.stringify(safeUser))
        dispatch(authInitialized(safeUser as AuthUser))
      })
      .catch(() => {
        if (!active) return
        window.sessionStorage.removeItem('authUser')
        dispatch(authInitialized(null))
      })
    return () => { active = false }
  }, [dispatch])

  return null
}

export default function App() {
  return (
    <Provider store={store}>
      <AuthBootstrap />
      <BrowserRouter>
        <Routes>
          <Route element={<StorefrontLayout />}>
            <Route element={<HomePage />} path="/" />
            <Route element={<HomePage />} path="/home" />
            <Route element={<CategoryPage />} path="/categorie/:cat" />
            <Route element={<ArticlePage />} path="/article/:id" />
            <Route element={<SignupPage />} path="/signup" />
            <Route element={<LoginPage />} path="/login" />
            <Route element={<CartPage />} path="/panier" />
            <Route element={<RequireClient />}>
              <Route element={<CheckoutPage />} path="/checkout" />
              <Route element={<ProfilePage />} path="/profile" />
            </Route>
            <Route element={<NotFoundPage />} path="*" />
          </Route>
          <Route element={<RequireAdmin />}>
            <Route element={<DashboardShell links={adminLinks} title="Administration" />} path="/dashboard-admin">
              <Route element={<Navigate replace to="users" />} index />
              <Route element={<AdminUsersPage />} path="users" />
              <Route element={<AdminOrdersPage />} path="ordres" />
              <Route element={<AdminProductsPage />} path="produits" />
              <Route element={<AdminCategoriesPage />} path="categories" />
              <Route element={<AddProductPage />} path="ajouterproduit" />
              <Route element={<UpdateProductPage />} path="modifierProduit/:id" />
              <Route element={<CommandDetailsPage />} path="command/:id" />
              <Route element={<AdminRequestsPage />} path="demandes" />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  )
}