import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { Role } from '../../models/Role'
import type { User } from '../../models/User'
import { authService } from '../../services/authService'
import { roleService } from '../../services/roleService'
import { userService } from '../../services/userService'
import {
  loginFailed,
  loginStarted,
  loginSucceeded,
  type AuthUser,
} from '../../store/authSlice'

interface LoginForm {
  username: string
  password: string
}

interface LoginLocationState {
  from?: { pathname?: string }
  message?: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>()
  const locationState = location.state as LoginLocationState | null

  async function handleSignIn(credentials: LoginForm) {
    setError('')
    dispatch(loginStarted())
    try {
      const { user: loginUser } = await authService.login(credentials)
      let user: User = loginUser
      try {
        user = await userService.getUser()
      } catch {
        const roleId =
          typeof loginUser.role === 'string'
            ? loginUser.role
            : loginUser.role?._id
        if (roleId) {
          try {
            user = {
              ...loginUser,
              role: (await roleService.getRoleById(roleId)) as Role,
            }
          } catch {
            user = loginUser
          }
        }
      }

      const { password: _password, ...safeUser } = user
      const authUser = safeUser as AuthUser
      window.sessionStorage.setItem('authUser', JSON.stringify(authUser))
      dispatch(loginSucceeded({ user: authUser }))
      const destination = locationState?.from?.pathname
      const roleName =
        typeof authUser.role === 'object' ? authUser.role.name : ''
      navigate(
        destination || (roleName === 'Admin' ? '/dashboard-admin' : '/home'),
        { replace: true },
      )
    } catch (loginError: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(loginError)
        ? (loginError.response?.data?.message ??
          'Connexion impossible. Vérifiez vos identifiants.')
        : 'Connexion impossible. Vérifiez vos identifiants.'
      dispatch(loginFailed(message))
      setError(message)
    }
  }

  return (
    <main className="auth-page Cinzel">
      <form className="auth-panel" onSubmit={handleSubmit(handleSignIn)}>
        <h1>Connexion</h1>
        {locationState?.message && <p role="status">{locationState.message}</p>}
        <div className="auth-field">
          <label htmlFor="username">Nom d’utilisateur</label>
          <input
            autoComplete="username"
            className="form-control"
            id="username"
            {...register('username', {
              required: 'Entrez votre nom d’utilisateur.',
            })}
          />
          {errors.username && (
            <small className="text-danger">{errors.username.message}</small>
          )}
        </div>
        <div className="auth-field">
          <label htmlFor="password">Mot de passe</label>
          <input
            autoComplete="current-password"
            className="form-control"
            id="password"
            type="password"
            {...register('password', {
              required: 'Entrez votre mot de passe.',
            })}
          />
          {errors.password && (
            <small className="text-danger">{errors.password.message}</small>
          )}
        </div>
        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}
        <button
          className="hijabi-button w-100 my-3"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Connexion…' : 'CONNEXION'}
        </button>
        <p className="text-center mb-0">
          <Link className="text-dark" to="/signup">
            Créer un compte
          </Link>
        </p>
      </form>
    </main>
  )
}
