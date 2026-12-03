import axios from 'axios'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import type { Command } from '../../models/Command'
import { clientService } from '../../services/clientService'
import { commandService } from '../../services/commandService'
import { paymentService } from '../../services/paymentService'
import { userService } from '../../services/userService'
import { useAppDispatch } from '../../store/hooks'
import { userUpdated, type AuthUser } from '../../store/authSlice'

interface ProfileForm {
  fullname: string
  username: string
  email: string
  phone: string
  street: string
  city: string
  postalCode: string
  country: string
}

function errorMessage(error: unknown): string {
  return axios.isAxiosError<{ message?: string }>(error)
    ? (error.response?.data?.message ?? 'Une erreur est survenue.')
    : 'Une erreur est survenue.'
}

function paymentStatusLabel(order: Command): string {
  if (order.paymentStatus === 'paid') return 'Payé'
  if (order.paymentStatus === 'failed') return 'Échec du paiement'
  if (order.paymentStatus === 'refunded') return 'Remboursé'
  if (order.paymentMethod === 'cash_on_delivery')
    return 'À régler à la livraison'
  return 'En attente de paiement'
}

export default function ProfilePage() {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [orders, setOrders] = useState<Command[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const [resolvedPaymentNotice, setResolvedPaymentNotice] = useState('')
  const [retryingCommandId, setRetryingCommandId] = useState('')
  const sessionId = searchParams.get('session_id')
  const paymentResult = searchParams.get('payment')
  const locationMessage = (location.state as { message?: string } | null)
    ?.message
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>()

  useEffect(() => {
    let active = true
    Promise.all([userService.getUser(), clientService.getMyClient()])
      .then(([user, profile]) => {
        if (!active) return
        reset({
          fullname: user.fullname,
          username: user.username,
          email: user.email,
          phone: profile.phone,
          street: profile.defaultAddress?.street || '',
          city: profile.defaultAddress?.city || '',
          postalCode: profile.defaultAddress?.postalCode || '',
          country: profile.defaultAddress?.country || 'Tunisia',
        })
      })
      .catch((profileError: unknown) => {
        if (active) setError(errorMessage(profileError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    commandService
      .getMyCommands()
      .then((result) => {
        if (active) setOrders(result)
      })
      .catch((orderError: unknown) => {
        if (active) setError(errorMessage(orderError))
      })
    return () => {
      active = false
    }
  }, [reset])

  useEffect(() => {
    if (!sessionId) {
      if (paymentResult === 'cancelled') {
        sessionStorage.removeItem('pendingStripeCommandId')
        sessionStorage.removeItem('pendingStripeCartSignature')
      }
      return
    }

    sessionStorage.removeItem('pendingStripeCommandId')
    sessionStorage.removeItem('pendingStripeCartSignature')
    const checkoutSessionId = sessionId
    let active = true
    let attempts = 0
    let timer: ReturnType<typeof setTimeout>

    async function checkPaymentStatus() {
      try {
        const payment = await paymentService.getStatus(checkoutSessionId)
        if (!active) return

        if (payment.status === 'PAID') {
          setResolvedPaymentNotice(
            'Paiement confirmé. Merci pour votre commande.',
          )
          sessionStorage.removeItem('pendingStripeCommandId')
          commandService
            .getMyCommands()
            .then(setOrders)
            .catch(() => undefined)
        } else if (payment.status === 'FAILED') {
          setResolvedPaymentNotice(
            'Le paiement a échoué. Vous pouvez réessayer depuis votre commande.',
          )
          commandService
            .getMyCommands()
            .then(setOrders)
            .catch(() => undefined)
        } else if (payment.status === 'REFUNDED') {
          setResolvedPaymentNotice('Ce paiement a été remboursé.')
          commandService
            .getMyCommands()
            .then(setOrders)
            .catch(() => undefined)
        } else {
          setResolvedPaymentNotice('Confirmation du paiement en cours…')
          if (attempts < 8) {
            attempts += 1
            timer = setTimeout(() => {
              void checkPaymentStatus()
            }, 1500)
          }
        }
      } catch {
        if (active)
          setResolvedPaymentNotice(
            'Impossible de vérifier le paiement pour le moment.',
          )
      }
    }

    void checkPaymentStatus()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [sessionId, paymentResult])

  async function retryPayment(commandId: string) {
    setError('')
    setRetryingCommandId(commandId)
    try {
      const session = await paymentService.createCheckout(commandId)
      sessionStorage.setItem('pendingStripeCommandId', commandId)
      window.location.assign(session.url)
    } catch (retryError: unknown) {
      setError(errorMessage(retryError))
      setRetryingCommandId('')
    }
  }

  const paymentNotice =
    paymentResult === 'cancelled'
      ? 'Paiement annulé. Vous pouvez le reprendre depuis votre commande.'
      : sessionId
        ? resolvedPaymentNotice
        : ''

  async function saveProfile(values: ProfileForm) {
    setError('')
    setSaved('')
    try {
      const updatedUser = await userService.updateUser({
        fullname: values.fullname.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
      })
      const { password: _password, ...safeUser } = updatedUser
      dispatch(userUpdated(safeUser as AuthUser))
      await clientService.updateMyClient({
        phone: values.phone.trim(),
        defaultAddress: {
          street: values.street.trim(),
          city: values.city.trim(),
          postalCode: values.postalCode.trim(),
          country: values.country.trim(),
        },
      })
      setSaved('Vos informations ont été mises à jour.')
    } catch (saveError: unknown) {
      setError(errorMessage(saveError))
    }
  }

  return (
    <main className="page-container profile-page">
      <header className="profile-heading">
        <div>
          <p className="checkout-kicker">ESPACE CLIENT</p>
          <h1 className="page-title">Mon compte</h1>
        </div>
        <Link className="profile-shop-link" to="/categorie/tous">
          Continuer les achats
        </Link>
      </header>
      {locationMessage && (
        <p className="profile-notice" role="status">
          {locationMessage}
        </p>
      )}
      {paymentNotice && (
        <p className="profile-notice" role="status">
          {paymentNotice}
        </p>
      )}
      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}
      <section className="profile-section">
        <h2>Mes informations & adresse par défaut</h2>
        {loading ? (
          <p className="text-secondary">Chargement du profil…</p>
        ) : (
          <form className="profile-form" onSubmit={handleSubmit(saveProfile)}>
            <label className="form-field" htmlFor="profile-fullname">
              Nom complet
              <input
                autoComplete="name"
                className="form-control"
                id="profile-fullname"
                {...register('fullname', {
                  required: 'Entrez votre nom complet.',
                })}
              />
              {errors.fullname && (
                <small className="text-danger">{errors.fullname.message}</small>
              )}
            </label>
            <label className="form-field" htmlFor="profile-username">
              Nom d’utilisateur
              <input
                autoComplete="username"
                className="form-control"
                id="profile-username"
                {...register('username', {
                  required: 'Entrez un nom d’utilisateur.',
                  minLength: { value: 3, message: 'Minimum 3 caractères.' },
                })}
              />
              {errors.username && (
                <small className="text-danger">{errors.username.message}</small>
              )}
            </label>
            <label className="form-field" htmlFor="profile-email">
              Email
              <input
                autoComplete="email"
                className="form-control"
                id="profile-email"
                type="email"
                {...register('email', {
                  required: 'Entrez votre email.',
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: 'Entrez un email valide.',
                  },
                })}
              />
              {errors.email && (
                <small className="text-danger">{errors.email.message}</small>
              )}
            </label>
            <label className="form-field" htmlFor="profile-phone">
              Téléphone
              <input
                autoComplete="tel"
                className="form-control"
                id="profile-phone"
                {...register('phone', {
                  required: 'Entrez votre numéro de téléphone.',
                  minLength: { value: 8, message: 'Entrez un numéro valide.' },
                })}
              />
              {errors.phone && (
                <small className="text-danger">{errors.phone.message}</small>
              )}
            </label>
            <label className="form-field profile-wide" htmlFor="profile-street">
              Adresse
              <input
                autoComplete="street-address"
                className="form-control"
                id="profile-street"
                {...register('street', { required: 'Entrez votre adresse.' })}
              />
              {errors.street && (
                <small className="text-danger">{errors.street.message}</small>
              )}
            </label>
            <label className="form-field" htmlFor="profile-city">
              Ville
              <input
                autoComplete="address-level2"
                className="form-control"
                id="profile-city"
                {...register('city', { required: 'Entrez votre ville.' })}
              />
              {errors.city && (
                <small className="text-danger">{errors.city.message}</small>
              )}
            </label>
            <label className="form-field" htmlFor="profile-postal">
              Code postal
              <input
                autoComplete="postal-code"
                className="form-control"
                id="profile-postal"
                {...register('postalCode', {
                  required: 'Entrez votre code postal.',
                })}
              />
              {errors.postalCode && (
                <small className="text-danger">
                  {errors.postalCode.message}
                </small>
              )}
            </label>
            <label className="form-field" htmlFor="profile-country">
              Pays
              <input
                autoComplete="country-name"
                className="form-control"
                id="profile-country"
                {...register('country', { required: 'Entrez votre pays.' })}
              />
              {errors.country && (
                <small className="text-danger">{errors.country.message}</small>
              )}
            </label>
            {saved && (
              <p className="text-success profile-wide" role="status">
                {saved}
              </p>
            )}
            <div className="profile-wide">
              <button
                className="hijabi-button"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting
                  ? 'Enregistrement…'
                  : 'Enregistrer mes informations'}
              </button>
            </div>
          </form>
        )}
      </section>
      <section className="profile-section order-history">
        <div className="profile-section-heading">
          <h2>Historique des commandes</h2>
          <span>
            {orders.length} commande{orders.length === 1 ? '' : 's'}
          </span>
        </div>
        {orders.length === 0 ? (
          <p className="text-secondary">Aucune commande pour le moment.</p>
        ) : (
          <div className="order-history-list">
            {orders.map((order) => (
              <article className="order-history-item" key={order._id}>
                <header>
                  <div>
                    <strong>
                      Commande {order._id.slice(-8).toUpperCase()}
                    </strong>
                    <time>
                      {new Date(order.date_cmmd).toLocaleDateString('fr-TN')}
                    </time>
                  </div>
                  <span className="order-status">
                    Commande :{' '}
                    {order.status === 0
                      ? 'En attente'
                      : order.status === 1
                        ? 'Confirmée'
                        : 'Mise à jour'}
                  </span>
                </header>
                <ul>
                  {order.Products.map((line, index) => {
                    const product =
                      typeof line._id === 'object' ? line._id : null
                    return (
                      <li key={`${order._id}-${index}`}>
                        <span>
                          {product?.name || 'Article'}
                          {line.size || line.color
                            ? ` · ${[line.size, line.color].filter(Boolean).join(' / ')}`
                            : ''}{' '}
                          × {line.qte}
                        </span>
                        <span>{(line.price * line.qte).toFixed(3)} TND</span>
                      </li>
                    )
                  })}
                </ul>
                {order.shippingAddress && (
                  <p className="order-delivery">
                    Livraison : {order.shippingAddress.street},{' '}
                    {order.shippingAddress.city}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                )}
                {order.paymentMethod === 'stripe' &&
                  order.paymentStatus === 'failed' && (
                    <button
                      className="hijabi-button order-retry-payment"
                      disabled={retryingCommandId === order._id}
                      type="button"
                      onClick={() => {
                        void retryPayment(order._id)
                      }}
                    >
                      {retryingCommandId === order._id
                        ? 'Redirection…'
                        : 'Réessayer le paiement'}
                    </button>
                  )}
                <footer>
                  <div className="order-payment-details">
                    <span className="order-payment-method">
                      {order.paymentMethod === 'cash_on_delivery'
                        ? 'Paiement à la livraison'
                        : 'Carte bancaire (Stripe)'}
                    </span>
                    <span
                      className={`order-payment-status order-payment-status-${order.paymentStatus || 'unpaid'}`}
                    >
                      Paiement : {paymentStatusLabel(order)}
                    </span>
                  </div>
                  <strong>{Number(order.total).toFixed(3)} TND</strong>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
