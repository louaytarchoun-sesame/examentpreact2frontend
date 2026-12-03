import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../../services/authService'
import { roleService } from '../../services/roleService'

interface SignupForm {
  fullname: string
  username: string
  email: string
  password: string
  pdp: string
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({
    defaultValues: { pdp: '/images/logo.jpg' },
  })

  async function handleSignup(values: SignupForm) {
    setError('')
    try {
      const clientRole = (await roleService.getRoles()).find(
        (role) => role.name === 'Client',
      )
      if (!clientRole) throw new Error('Le rôle Client est indisponible.')
      await authService.signup({ ...values, role: clientRole._id })
      navigate('/login', {
        replace: true,
        state: { message: 'Compte créé. Vous pouvez vous connecter.' },
      })
    } catch (signupError: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(signupError)
        ? (signupError.response?.data?.message ??
          'Impossible de créer le compte.')
        : signupError instanceof Error
          ? signupError.message
          : 'Impossible de créer le compte.'
      setError(message)
    }
  }

  return (
    <main className="auth-page Cinzel">
      <form className="auth-panel" onSubmit={handleSubmit(handleSignup)}>
        <h1>Créer un compte</h1>
        <div className="auth-field">
          <label htmlFor="fullname">Nom complet</label>
          <input
            autoComplete="name"
            className="form-control"
            id="fullname"
            {...register('fullname', {
              required: 'Le nom complet est obligatoire.',
            })}
          />
          {errors.fullname && (
            <small className="text-danger">{errors.fullname.message}</small>
          )}
        </div>
        <div className="auth-field">
          <label htmlFor="username">Nom d’utilisateur</label>
          <input
            autoComplete="username"
            className="form-control"
            id="username"
            {...register('username', {
              required: 'Le nom d’utilisateur est obligatoire.',
              minLength: { value: 3, message: 'Minimum 3 caractères.' },
            })}
          />
          {errors.username && (
            <small className="text-danger">{errors.username.message}</small>
          )}
        </div>
        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input
            autoComplete="email"
            className="form-control"
            id="email"
            type="email"
            {...register('email', {
              required: 'L’email est obligatoire.',
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: 'Entrez un email valide.',
              },
            })}
          />
          {errors.email && (
            <small className="text-danger">{errors.email.message}</small>
          )}
        </div>
        <div className="auth-field">
          <label htmlFor="password">Mot de passe</label>
          <input
            autoComplete="new-password"
            className="form-control"
            id="password"
            type="password"
            {...register('password', {
              required: 'Le mot de passe est obligatoire.',
              minLength: { value: 8, message: 'Minimum 8 caractères.' },
            })}
          />
          {errors.password && (
            <small className="text-danger">{errors.password.message}</small>
          )}
        </div>
        <input type="hidden" {...register('pdp')} />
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
          {isSubmitting ? 'Création…' : 'CRÉER'}
        </button>
        <p className="text-center mb-0">
          <Link className="text-dark" to="/login">
            J’ai déjà un compte
          </Link>
        </p>
      </form>
    </main>
  )
}
