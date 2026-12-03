import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '../../models/Category.ts'
import type { Product } from '../../models/Product.ts'
import { categoryService } from '../../services/categoryService.ts'
import { productService } from '../../services/productService.ts'
import ProductCard from '../../components/ProductCard.tsx'

const categoryImages = [
  '/images/khimars.png',
  '/images/abaya-anikaboutique.png',
  '/images/prixdoux.png',
]

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    productService
      .getProducts()
      .then((result) => {
        if (active) setProducts(result)
      })
      .catch(() => {
        if (active)
          setError('Les produits ne sont pas disponibles pour le moment.')
      })
    categoryService
      .getCategories()
      .then((result) => {
        if (active) setCategories(result)
      })
      .catch(() => {
        if (active)
          setError('Les catégories ne sont pas disponibles pour le moment.')
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <img
        alt="Collection Hijabify"
        className="home-banner"
        src="/images/banner.jpg"
      />
      <div className="scrolling-text bgc Cinzel">
        <span>LIVRAISON GRATUITE MONDIAL RELAY À PARTIR DE 80DT</span>
      </div>
      <section className="home-intro Cinzel">
        <h1>Vêtements pour la femme musulmane</h1>
        <p>
          Hijabify boutique vous propose des vêtements aux couleurs tendances
          pour les femmes musulmanes. Vous retrouverez des vêtements amples et
          longs pour respecter au maximum votre valeur et votre éthique.
          Découvrez notre collection d&apos;abayas, khimars et hijabs amples et
          tendances, pour tous les budgets.
        </p>
        <Link className="hijabi-button" to="/categorie/tous">
          VOIR TOUS LES ARTICLES
        </Link>
      </section>
      <img
        alt="Soldes Hijabify"
        className="home-campaign"
        src="/images/solde.jpg"
      />
      <img
        alt="Découvrez les offres de la boutique"
        className="home-campaign"
        src="/images/sale.png"
      />
      <img
        alt="Collection Hijabify"
        className="home-campaign"
        src="/images/icon-_2.png"
      />
      <section className="container py-2">
        <h2 className="section-heading">LES DERNIÈRES NOUVEAUTÉS</h2>
        <div className="row g-3 g-lg-4">
          {products.slice(0, 4).map((product) => (
            <div className="col-6 col-lg-3" key={product._id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        {error && <p className="text-center text-secondary mt-3">{error}</p>}
        <div className="text-center my-5">
          <Link className="hijabi-button" to="/categorie/tous">
            TOUT AFFICHER
          </Link>
        </div>
        <div className="row g-3 mb-5">
          {categories.slice(0, 3).map((category, index) => (
            <Link
              aria-label={`Découvrir ${category.name}`}
              className="col-12 col-md-4 category-tile"
              key={category._id}
              to={`/categorie/${encodeURIComponent(category.name)}`}
            >
              <img
                alt={category.name}
                loading="lazy"
                src={categoryImages[index % categoryImages.length]}
              />
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
