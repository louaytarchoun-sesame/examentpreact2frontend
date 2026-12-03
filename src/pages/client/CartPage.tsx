import { Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  removeFromCart,
  selectCartItems,
  selectCartTotal,
  setCartQuantity,
} from '../../store/cartSlice'
import { getBackendAssetUrl } from '../../utils/assets'

export default function CartPage() {
  const items = useAppSelector(selectCartItems)
  const total = useAppSelector(selectCartTotal)
  const dispatch = useAppDispatch()

  return (
    <main className="page-container Cinzel">
      <header className="text-center mb-5">
        <h1 className="page-title mb-2">Votre panier</h1>
        <Link className="text-dark" to="/categorie/tous">
          Continuer les achats
        </Link>
      </header>
      {items.length === 0 ? (
        <p className="text-center text-secondary py-5">
          Votre panier est vide.
        </p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Options</th>
                  <th>Prix</th>
                  <th>Quantité</th>
                  <th>Total</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.key}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          alt={item.product.name}
                          className="cart-thumb"
                          src={
                            item.product.pics[0]
                              ? getBackendAssetUrl(item.product.pics[0])
                              : '/images/cardimg.jpg'
                          }
                        />
                        <Link
                          className="text-dark"
                          to={`/article/${item.productId}`}
                        >
                          {item.product.name}
                        </Link>
                      </div>
                    </td>
                    <td>
                      {[item.size, item.color].filter(Boolean).join(' / ') ||
                        '—'}
                    </td>
                    <td>{Number(item.product.price).toFixed(3)} TND</td>
                    <td>
                      <input
                        aria-label={`Quantité de ${item.product.name}`}
                        className="form-control number-input"
                        max={item.product.qte}
                        min="1"
                        onChange={(event) =>
                          dispatch(
                            setCartQuantity({
                              key: item.key,
                              quantity: Number(event.target.value),
                            }),
                          )
                        }
                        type="number"
                        value={item.quantity}
                      />
                    </td>
                    <td>
                      {(Number(item.product.price) * item.quantity).toFixed(3)}{' '}
                      TND
                    </td>
                    <td>
                      <button
                        aria-label={`Retirer ${item.product.name}`}
                        className="btn btn-link text-dark p-1"
                        onClick={() => dispatch(removeFromCart(item.key))}
                        type="button"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="cart-checkout-row">
            <p className="fs-5 fw-semibold">Total : {total.toFixed(3)} TND</p>
            <Link className="hijabi-button" to="/checkout">
              Commander
            </Link>
          </div>
        </>
      )}
    </main>
  )
}
