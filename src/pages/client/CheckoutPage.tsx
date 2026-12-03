import axios from 'axios'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { clientService } from '../../services/clientService'
import { commandService } from '../../services/commandService'
import { paymentService } from '../../services/paymentService'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  clearCart,
  selectCartItems,
  selectCartTotal,
} from '../../store/cartSlice'
import type { ClientAddress } from '../../models/Client'

interface CheckoutForm extends ClientAddress {
  phone: string
  note: string
  saveAddress: boolean
  paymentMethod: 'cash_on_delivery' | 'stripe'
}

function getErrorMessage(error: unknown): string {
  return axios.isAxiosError<{ message?: string }>(error)
    ? (error.response?.data?.message ?? 'La commande n’a pas pu être envoyée.')
    : 'La commande n’a pas pu être envoyée.'
}

export default function CheckoutPage() {
  const items = useAppSelector(selectCartItems)
  const total = useAppSelector(selectCartTotal)
  const user = useAppSelector((state) => state.auth.user)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [loadingAddress, setLoadingAddress] = useState(true)
  const [error, setError] = useState('')
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<CheckoutForm['paymentMethod']>('cash_on_delivery')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutForm>({
    defaultValues: {
      phone: '',
      street: '',
      city: '',
      postalCode: '',
      country: 'Tunisia',
      note: '',
      saveAddress: true,
      paymentMethod: 'cash_on_delivery',
    },
  })

  useEffect(() => {
    let active = true
    clientService
      .getMyClient()
      .then((client) => {
        if (active)
          reset({
            phone: client.phone,
            ...client.defaultAddress,
            country: client.defaultAddress?.country || 'Tunisia',
            note: '',
            saveAddress: true,
            paymentMethod: 'cash_on_delivery',
          })
      })
      .catch(() => {
        if (active) setError('Impossible de charger votre adresse enregistrée.')
      })
      .finally(() => {
        if (active) setLoadingAddress(false)
      })
    return () => {
      active = false
    }
  }, [reset])

  async function submitCheckout(values: CheckoutForm) {
    setError('')
    const address: ClientAddress = {
      street: values.street.trim(),
      city: values.city.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim(),
    }
    const cartSignature = JSON.stringify(
      items.map((item) => [
        item.productId,
        item.quantity,
        item.size ?? null,
        item.color ?? null,
      ]),
    )
    try {
      if (values.saveAddress)
        await clientService.updateMyClient({
          phone: values.phone.trim(),
          defaultAddress: address,
        })
      const savedCartSignature = sessionStorage.getItem(
        'pendingStripeCartSignature',
      )
      let commandId =
        values.paymentMethod === 'stripe' &&
        savedCartSignature === cartSignature
          ? sessionStorage.getItem('pendingStripeCommandId')
          : null

      if (!commandId) {
        const command = await commandService.createCommand({
          products: items.map((item) => ({
            idProduct: item.productId,
            qte: item.quantity,
            size: item.size,
            color: item.color,
          })),
          phone: values.phone.trim(),
          shippingAddress: address,
          note: values.note,
          paymentMethod: values.paymentMethod,
        })
        commandId = command._id
        if (values.paymentMethod === 'stripe') {
          sessionStorage.setItem('pendingStripeCommandId', commandId)
          sessionStorage.setItem('pendingStripeCartSignature', cartSignature)
        }
      }

      if (values.paymentMethod === 'stripe') {
        const session = await paymentService.createCheckout(commandId)
        dispatch(clearCart())
        window.location.assign(session.url)
        return
      }

      dispatch(clearCart())
      sessionStorage.removeItem('pendingStripeCommandId')
      sessionStorage.removeItem('pendingStripeCartSignature')
      navigate('/profile', {
        replace: true,
        state: { message: 'Commande confirmée. Paiement à la livraison.' },
      })
    } catch (checkoutError: unknown) {
      setError(getErrorMessage(checkoutError))
    }
  }

  if (items.length === 0) {
    return (
      <main className="page-container Cinzel">
        <h1 className="page-title">Finaliser la commande</h1>
        <p>Votre panier est vide.</p>
        <Link className="hijabi-button" to="/categorie/tous">
          Continuer les achats
        </Link>
      </main>
    )
  }

  return (
    <main className="page-container checkout-page">
      <header className="checkout-heading">
        <p className="checkout-kicker">VOTRE COMMANDE</p>
        <h1 className="page-title">Livraison & paiement</h1>
      </header>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit(submitCheckout)}>
          <section className="checkout-section">
            <h2>Coordonnées</h2>
            <div className="checkout-account">
              <span>{user?.fullname || user?.username}</span>
              <span>{user?.email}</span>
            </div>
            <label className="form-field" htmlFor="checkout-phone">
              Téléphone
              <input
                autoComplete="tel"
                className="form-control"
                id="checkout-phone"
                {...register('phone', {
                  required: 'Entrez votre numéro de téléphone.',
                  minLength: { value: 8, message: 'Entrez un numéro valide.' },
                })}
              />
              {errors.phone && (
                <small className="text-danger">{errors.phone.message}</small>
              )}
            </label>
          </section>
          <section className="checkout-section">
            <h2>Adresse de livraison</h2>
            {loadingAddress ? (
              <p className="text-secondary">Chargement de votre adresse…</p>
            ) : null}
            <label className="form-field" htmlFor="checkout-street">
              Adresse
              <input
                autoComplete="street-address"
                className="form-control"
                id="checkout-street"
                {...register('street', { required: 'Entrez votre adresse.' })}
              />
              {errors.street && (
                <small className="text-danger">{errors.street.message}</small>
              )}
            </label>
            <div className="checkout-form-row">
              <label className="form-field" htmlFor="checkout-city">
                Ville
                <input
                  autoComplete="address-level2"
                  className="form-control"
                  id="checkout-city"
                  {...register('city', { required: 'Entrez votre ville.' })}
                />
                {errors.city && (
                  <small className="text-danger">{errors.city.message}</small>
                )}
              </label>
              <label className="form-field" htmlFor="checkout-postal">
                Code postal
                <input
                  autoComplete="postal-code"
                  className="form-control"
                  id="checkout-postal"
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
            </div>
            <label className="form-field" htmlFor="checkout-country">
              Pays
              <input
                autoComplete="country-name"
                className="form-control"
                id="checkout-country"
                {...register('country', { required: 'Entrez votre pays.' })}
              />
              {errors.country && (
                <small className="text-danger">{errors.country.message}</small>
              )}
            </label>
            <label className="checkout-checkbox">
              <input type="checkbox" {...register('saveAddress')} /> Enregistrer
              comme adresse par défaut
            </label>
          </section>
          <section className="checkout-section">
            <h2>Paiement</h2>
            <label className="payment-choice">
              <input
                type="radio"
                value="cash_on_delivery"
                {...register('paymentMethod', {
                  required: 'Choisissez un mode de paiement.',
                  onChange: () => setSelectedPaymentMethod('cash_on_delivery'),
                })}
              />{' '}
              Paiement à la livraison <span>Espèces lors de la réception</span>
            </label>
            <label className="payment-choice">
              <input
                type="radio"
                value="stripe"
                {...register('paymentMethod', {
                  required: 'Choisissez un mode de paiement.',
                  onChange: () => setSelectedPaymentMethod('stripe'),
                })}
              />{' '}
              Carte bancaire{' '}
              <span>
                Paiement sécurisé avec Stripe. Le montant sera facturé en EUR au
                taux de 1 EUR = 3,35 TND.
              </span>
            </label>
            <label className="form-field" htmlFor="checkout-note">
              Note pour la livraison{' '}
              <span className="optional-label">Facultatif</span>
              <textarea
                className="form-control"
                id="checkout-note"
                rows={3}
                {...register('note', {
                  maxLength: { value: 500, message: 'Maximum 500 caractères.' },
                })}
              />
              {errors.note && (
                <small className="text-danger">{errors.note.message}</small>
              )}
            </label>
          </section>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          <button
            className="hijabi-button checkout-submit"
            disabled={isSubmitting || loadingAddress}
            type="submit"
          >
            {isSubmitting ? 'Validation…' : 'Confirmer la commande'}
          </button>
        </form>
        <aside className="checkout-summary">
          <h2>
            Votre panier <span>{items.length}</span>
          </h2>
          <ul>
            {items.map((item) => (
              <li key={item.key}>
                <span className="checkout-item-quantity">{item.quantity}</span>
                <span className="checkout-item-name">
                  {item.product.name}
                  <small>
                    {[item.size, item.color].filter(Boolean).join(' / ')}
                  </small>
                </span>
                <strong>
                  {(Number(item.product.price) * item.quantity).toFixed(3)} TND
                </strong>
              </li>
            ))}
          </ul>
          <div className="checkout-total">
            <span>
              Total à payer{' '}
              {selectedPaymentMethod === 'stripe'
                ? 'en ligne'
                : 'à la livraison'}
            </span>
            <strong>{total.toFixed(3)} TND</strong>
          </div>
          <Link className="checkout-back-link" to="/panier">
            Modifier le panier
          </Link>
        </aside>
      </div>
    </main>
  )
}
