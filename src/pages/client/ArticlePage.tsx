import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Comment } from '../../models/Comment'
import type { Product } from '../../models/Product'
import { productService } from '../../services/productService'
import { useAppDispatch } from '../../store/hooks'
import { addToCart } from '../../store/cartSlice'
import { getBackendAssetUrl } from '../../utils/assets'

function commentAuthor(comment: Comment): string {
  if (typeof comment.Client !== 'object' || !comment.Client) return 'Client'
  const user = comment.Client.user
  return typeof user === 'object' && user ? user.username : 'Client'
}

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const [product, setProduct] = useState<Product | null>(null)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState<number | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [cartMessage, setCartMessage] = useState('')

  useEffect(() => {
    let active = true
    if (!id)
      return () => {
        active = false
      }

    productService
      .getProductById(id)
      .then((result) => {
        if (!active) return
        setProduct(result)
        setSelectedSize(result.sizes[0] ?? null)
        setSelectedColor(result.couleurs[0] ?? null)
      })
      .catch(() => {
        if (active) setError('Ce produit est introuvable.')
      })

    return () => {
      active = false
    }
  }, [id])

  function handleAddToCart() {
    if (!product) return
    if (product.status !== 1 || product.qte < 1) {
      setCartMessage('Ce produit est indisponible.')
      return
    }
    if (quantity > product.qte) {
      setCartMessage('La quantité dépasse le stock disponible.')
      return
    }
    dispatch(
      addToCart({
        product,
        quantity,
        size: selectedSize,
        color: selectedColor,
      }),
    )
    setCartMessage('Produit ajouté au panier.')
  }

  if (error)
    return (
      <main className="page-container">
        <p className="text-secondary">{error}</p>
      </main>
    )
  if (!product)
    return (
      <main className="page-container">
        <p className="text-secondary">Chargement du produit…</p>
      </main>
    )

  const images = product.pics.length ? product.pics : ['/images/cardimg.jpg']
  const categoryName =
    typeof product.category === 'string'
      ? product.category
      : product.category.name
  const comments = product.comments ?? []

  return (
    <main className="page-container">
      <div className="row g-4 g-lg-5">
        <div className="col-12 col-lg-8">
          <img
            alt={product.name}
            className="product-detail-image mb-3"
            src={getBackendAssetUrl(images[0])}
          />
          <div className="row g-3">
            {images.slice(1, 3).map((image) => (
              <div className="col-6" key={image}>
                <img
                  alt={product.name}
                  className="product-detail-image"
                  src={getBackendAssetUrl(image)}
                />
              </div>
            ))}
          </div>
        </div>
        <section className="col-12 col-lg-4 product-detail-main Cinzel">
          <div className="d-flex align-items-center gap-2 mb-3">
            <img
              alt="Hijabify"
              className="rounded-circle"
              height="34"
              src="/images/logoCompany.jpg"
              width="34"
            />
            <small>{categoryName}</small>
          </div>
          <h1 className="h3 fw-bold">{product.name}</h1>
          <p className="fs-5">{Number(product.price).toFixed(3)} TND</p>
          {product.sizes.length > 0 && (
            <fieldset className="mb-3">
              <legend className="fs-6 text-secondary">Taille</legend>
              {product.sizes.map((size) => (
                <label className="option-chip" key={size}>
                  <input
                    checked={selectedSize === size}
                    name="size"
                    onChange={() => setSelectedSize(size)}
                    type="radio"
                    value={size}
                  />
                  {size}
                </label>
              ))}
            </fieldset>
          )}
          {product.couleurs.length > 0 && (
            <fieldset className="mb-3">
              <legend className="fs-6 text-secondary">Couleur</legend>
              {product.couleurs.map((color) => (
                <label className="option-chip" key={color}>
                  <input
                    checked={selectedColor === color}
                    name="color"
                    onChange={() => setSelectedColor(color)}
                    type="radio"
                    value={color}
                  />
                  {color}
                </label>
              ))}
            </fieldset>
          )}
          <label className="form-label" htmlFor="quantity">
            Quantité
          </label>
          <input
            className="form-control w-auto"
            id="quantity"
            max={product.qte}
            min="1"
            onChange={(event) => setQuantity(Number(event.target.value))}
            type="number"
            value={quantity}
          />
          <button
            className="hijabi-button w-100 my-3"
            disabled={product.status !== 1 || product.qte < 1}
            onClick={handleAddToCart}
            type="button"
          >
            AJOUTER AU PANIER
          </button>
          {cartMessage && (
            <p className="small" role="status">
              {cartMessage}
            </p>
          )}
          <p className="lh-lg">{product.description}</p>
        </section>
      </div>

      <section className="row g-5 mt-5">
        <div className="col-12 col-lg-8">
          <h2 className="section-heading text-start mt-0">Commentaires</h2>
          <div className="border p-3 p-md-4">
            {comments.map((comment, index) => (
              <article
                className="border-top py-3"
                key={
                  typeof comment === 'string' ? comment : comment._id || index
                }
              >
                {typeof comment !== 'string' && (
                  <>
                    <strong>{commentAuthor(comment)}</strong>
                    <p className="mb-0 mt-2">{comment.description}</p>
                  </>
                )}
              </article>
            ))}
            {comments.length === 0 && (
              <p className="text-secondary mb-0">Aucun commentaire.</p>
            )}
          </div>
        </div>
        <aside className="col-12 col-lg-4">
          <h2 className="section-heading text-start mt-0">
            Découvrez également
          </h2>
          <img
            alt="Sélection Hijabify"
            className="product-detail-image"
            src="/images/cardimg.jpg"
          />
        </aside>
      </section>
    </main>
  )
}
