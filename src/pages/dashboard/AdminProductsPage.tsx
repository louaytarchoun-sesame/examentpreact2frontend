import { useEffect, useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageTable from '../../components/PageTable.tsx'
import type { Product } from '../../models/Product.ts'
import { productService } from '../../services/productService.ts'

const productColumns = [
  'ID',
  'Name',
  'Quantity',
  'Category',
  'Price',
  'Actions',
]

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadProducts() {
    setError('')
    try {
      setProducts(await productService.getProducts())
    } catch {
      setError('Impossible de charger les produits.')
    } finally {
      setLoading(false)
    }
  }

  // Async service results intentionally update this page's local view state.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    void loadProducts()
  }, [])

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Supprimer « ${product.name} » ?`)) return
    try {
      await productService.deleteProduct(product._id)
      setProducts((current) =>
        current.filter((entry) => entry._id !== product._id),
      )
    } catch {
      setError('Impossible de supprimer ce produit.')
    }
  }

  const rows = useMemo(
    () =>
      products.map((product) => ({
        ID: product._id,
        Name: product.name,
        Quantity: product.qte,
        Category:
          typeof product.category === 'string'
            ? product.category
            : product.category?.name,
        Price: `${Number(product.price).toFixed(3)} TND`,
        Actions: (
          <div className="d-flex align-items-center gap-3">
            <Link
              aria-label={`Modifier ${product.name}`}
              to={`/dashboard-admin/modifierProduit/${product._id}`}
            >
              <Pencil size={16} />
            </Link>
            <button
              aria-label={`Supprimer ${product.name}`}
              className="btn btn-link text-danger p-0"
              onClick={() => void deleteProduct(product)}
              type="button"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ),
      })),
    [products],
  )

  return (
    <>
      <h2 className="h4 mb-3">Produits</h2>
      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="text-secondary">Chargement…</p>
      ) : products.length ? (
        <PageTable columns={productColumns} rows={rows} rowKey="ID" />
      ) : (
        <p className="text-secondary">Aucun produit.</p>
      )}
    </>
  )
}
