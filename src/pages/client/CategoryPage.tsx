import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Product } from '../../models/Product.ts'
import { productService } from '../../services/productService.ts'
import ProductCard from '../../components/ProductCard.tsx'

const productsPerPage = 12

export default function CategoryPage() {
  const { cat = 'tous' } = useParams<{ cat: string }>()
  const title = cat.toLowerCase() === 'tous' ? 'Tous les produits' : cat
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [minimumPrice, setMinimumPrice] = useState('')
  const [maximumPrice, setMaximumPrice] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortOrder, setSortOrder] = useState('name-asc')
  const [currentPage, setCurrentPage] = useState(1)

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
    return () => {
      active = false
    }
  }, [])

  const normalizedCategory = cat.toLocaleLowerCase()
  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase()
    const filtered = products.filter((product) => {
      const categoryName =
        typeof product.category === 'string'
          ? product.category
          : product.category.name
      const matchesCategory =
        normalizedCategory === 'tous' ||
        categoryName.toLocaleLowerCase().includes(normalizedCategory)
      const searchableText = [
        product.name,
        product.description,
        ...product.couleurs,
      ]
        .join(' ')
        .toLocaleLowerCase()
      const price = Number(product.price) || 0

      return (
        matchesCategory &&
        (!query || searchableText.includes(query)) &&
        (minimumPrice === '' || price >= Number(minimumPrice)) &&
        (maximumPrice === '' || price <= Number(maximumPrice)) &&
        (!inStockOnly || (product.status === 1 && product.qte > 0))
      )
    })

    return filtered.sort((left, right) => {
      if (sortOrder === 'price-asc')
        return Number(left.price) - Number(right.price)
      if (sortOrder === 'price-desc')
        return Number(right.price) - Number(left.price)
      return left.name.localeCompare(right.name, 'fr')
    })
  }, [
    products,
    normalizedCategory,
    searchTerm,
    minimumPrice,
    maximumPrice,
    inStockOnly,
    sortOrder,
  ])
  const pageCount = Math.max(
    1,
    Math.ceil(filteredProducts.length / productsPerPage),
  )
  const activePage = Math.min(currentPage, pageCount)
  const visibleProducts = useMemo(() => {
    const start = (activePage - 1) * productsPerPage
    return filteredProducts.slice(start, start + productsPerPage)
  }, [filteredProducts, activePage])

  function resetFilters() {
    setSearchTerm('')
    setMinimumPrice('')
    setMaximumPrice('')
    setInStockOnly(false)
    setSortOrder('name-asc')
    setCurrentPage(1)
  }

  return (
    <main className="page-container">
      <nav aria-label="Fil d’Ariane" className="small text-secondary mb-3">
        <Link className="text-secondary" to="/home">
          Accueil
        </Link>
        <span className="mx-2">/</span>
        {title}
      </nav>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
        <h1 className="page-title text-uppercase mb-0">{title}</h1>
        <span className="small text-secondary">
          {filteredProducts.length} produits
        </span>
      </div>
      <div
        aria-label="Filtres produits"
        className="row g-3 align-items-end mb-4"
      >
        <div className="col-12 col-md-6 col-lg-4">
          <label className="form-label" htmlFor="product-search">
            Recherche
          </label>
          <input
            className="form-control"
            id="product-search"
            onChange={(event) => {
              setSearchTerm(event.target.value)
              setCurrentPage(1)
            }}
            placeholder="Nom, description, couleur"
            type="search"
            value={searchTerm}
          />
        </div>
        <div className="col-6 col-md-3 col-lg-2">
          <label className="form-label" htmlFor="minimum-price">
            Prix min. (TND)
          </label>
          <input
            className="form-control"
            id="minimum-price"
            min="0"
            onChange={(event) => {
              setMinimumPrice(event.target.value)
              setCurrentPage(1)
            }}
            step="0.001"
            type="number"
            value={minimumPrice}
          />
        </div>
        <div className="col-6 col-md-3 col-lg-2">
          <label className="form-label" htmlFor="maximum-price">
            Prix max. (TND)
          </label>
          <input
            className="form-control"
            id="maximum-price"
            min="0"
            onChange={(event) => {
              setMaximumPrice(event.target.value)
              setCurrentPage(1)
            }}
            step="0.001"
            type="number"
            value={maximumPrice}
          />
        </div>
        <div className="col-8 col-md-6 col-lg-2">
          <label className="form-label" htmlFor="product-sort">
            Trier par
          </label>
          <select
            className="form-select"
            id="product-sort"
            onChange={(event) => {
              setSortOrder(event.target.value)
              setCurrentPage(1)
            }}
            value={sortOrder}
          >
            <option value="name-asc">Nom (A à Z)</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </select>
        </div>
        <div className="col-4 col-md-6 col-lg-2">
          <div className="form-check mb-2">
            <input
              checked={inStockOnly}
              className="form-check-input"
              id="in-stock-only"
              onChange={(event) => {
                setInStockOnly(event.target.checked)
                setCurrentPage(1)
              }}
              type="checkbox"
            />
            <label className="form-check-label" htmlFor="in-stock-only">
              En stock
            </label>
          </div>
        </div>
        <div className="col-12 d-flex justify-content-end">
          <button
            className="btn btn-outline-dark btn-sm"
            onClick={resetFilters}
            type="button"
          >
            Réinitialiser les filtres
          </button>
        </div>
      </div>
      <div className="small text-secondary mb-3">
        {filteredProducts.length} produit
        {filteredProducts.length === 1 ? '' : 's'}
      </div>
      <div className="row g-3 g-lg-4">
        {visibleProducts.map((product) => (
          <div className="col-6 col-lg-3" key={product._id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
      {error && <p className="text-secondary">{error}</p>}
      {!error && products.length > 0 && visibleProducts.length === 0 && (
        <p className="text-secondary">
          Aucun produit ne correspond à ces filtres.
        </p>
      )}
      {filteredProducts.length > productsPerPage && (
        <nav
          aria-label="Pagination des produits"
          className="d-flex align-items-center justify-content-center gap-3 my-5"
        >
          <button
            className="btn btn-outline-dark btn-sm"
            disabled={activePage === 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            type="button"
          >
            Précédent
          </button>
          <span aria-live="polite" className="small">
            Page {activePage} sur {pageCount}
          </span>
          <button
            className="btn btn-outline-dark btn-sm"
            disabled={activePage === pageCount}
            onClick={() =>
              setCurrentPage((page) => Math.min(pageCount, page + 1))
            }
            type="button"
          >
            Suivant
          </button>
        </nav>
      )}
      <a
        aria-label="Retour en haut"
        className="hijabi-button position-fixed bottom-0 end-0 m-4"
        href="#top"
      >
        ↑
      </a>
    </main>
  )
}
