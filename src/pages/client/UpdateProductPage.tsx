import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import type { Category } from '../../models/Category'
import type { Product } from '../../models/Product'
import { categoryService } from '../../services/categoryService'
import { productService } from '../../services/productService'
import { uploadService } from '../../services/uploadService'
import { getBackendAssetUrl } from '../../utils/assets'

interface ProductForm {
  name: string
  description: string
  qte: number
  price: number
  category: string
  status: number
  pics: FileList
  sizes: { value: string }[]
  couleurs: { value: string }[]
}

function categoryId(product: Product): string {
  return typeof product.category === 'string'
    ? product.category
    : product.category._id
}

export default function UpdateProductPage() {
  const { id } = useParams<{ id: string }>()
  const [categories, setCategories] = useState<Category[]>([])
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [product, setProduct] = useState<Product | null>(null)
  const navigate = useNavigate()
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductForm>()
  const sizeFields = useFieldArray({ control, name: 'sizes' })
  const colorFields = useFieldArray({ control, name: 'couleurs' })

  useEffect(() => {
    let active = true
    if (!id)
      return () => {
        active = false
      }

    Promise.all([
      productService.getProductById(id),
      categoryService.getCategories(),
    ])
      .then(([loadedProduct, loadedCategories]) => {
        if (!active) return
        setProduct(loadedProduct)
        setCategories(loadedCategories)
        reset({
          name: loadedProduct.name,
          description: loadedProduct.description,
          qte: loadedProduct.qte,
          price: loadedProduct.price,
          category: categoryId(loadedProduct),
          status: loadedProduct.status,
          sizes: loadedProduct.sizes?.length
            ? loadedProduct.sizes.map((size) => ({ value: String(size) }))
            : [{ value: '' }],
          couleurs: loadedProduct.couleurs?.length
            ? loadedProduct.couleurs.map((color) => ({ value: color }))
            : [{ value: '' }],
        })
      })
      .catch(() => {
        if (active)
          setLoadError('Impossible de charger le produit et les catégories.')
      })

    return () => {
      active = false
    }
  }, [id, reset])

  async function submitUpdate(values: ProductForm) {
    const currentProduct = product
    if (!id || !currentProduct) return
    setSubmitError('')
    try {
      const newPics = await uploadService.uploadImages(
        Array.from(values.pics ?? []),
      )
      await productService.updateProduct(id, {
        name: values.name.trim(),
        description: values.description.trim(),
        qte: values.qte,
        price: values.price,
        category: values.category,
        status: values.status,
        pics: [...currentProduct.pics, ...newPics],
        sizes: [
          ...new Set(
            values.sizes
              .map(({ value }) => value.trim())
              .filter(Boolean)
              .map(Number),
          ),
        ],
        couleurs: [
          ...new Set(
            values.couleurs.map(({ value }) => value.trim()).filter(Boolean),
          ),
        ],
      })
      navigate('/dashboard-admin/produits')
    } catch {
      setSubmitError('Impossible de modifier le produit.')
    }
  }

  if (loadError)
    return (
      <section>
        <h2 className="h4 mb-3">Modifier Produit</h2>
        <p className="text-danger" role="alert">
          {loadError}
        </p>
      </section>
    )
  if (!product)
    return (
      <section>
        <h2 className="h4 mb-3">Modifier Produit</h2>
        <p className="text-secondary">Chargement du produit…</p>
      </section>
    )

  return (
    <section>
      <h2 className="h4 mb-3">Modifier Produit</h2>
      <form className="dashboard-form" onSubmit={handleSubmit(submitUpdate)}>
        <div className="form-grid">
          <div>
            <label className="form-label" htmlFor="product-name">
              Nom
            </label>
            <input
              className="form-control"
              id="product-name"
              {...register('name', {
                required: 'Le nom est obligatoire.',
                minLength: { value: 2, message: 'Minimum 2 caractères.' },
              })}
            />
            {errors.name && (
              <small className="text-danger">{errors.name.message}</small>
            )}
          </div>
          <div className="form-grid-full">
            <label className="form-label" htmlFor="product-description">
              Description
            </label>
            <textarea
              className="form-control"
              id="product-description"
              rows={3}
              {...register('description', {
                required: 'La description est obligatoire.',
              })}
            />
            {errors.description && (
              <small className="text-danger">
                {errors.description.message}
              </small>
            )}
          </div>
          <div>
            <label className="form-label" htmlFor="product-quantity">
              Quantité
            </label>
            <input
              className="form-control"
              id="product-quantity"
              min="0"
              type="number"
              {...register('qte', {
                valueAsNumber: true,
                required: true,
                min: 0,
              })}
            />
            {errors.qte && (
              <small className="text-danger">Quantité invalide.</small>
            )}
          </div>
          <div>
            <label className="form-label" htmlFor="product-price">
              Prix (TND)
            </label>
            <input
              className="form-control"
              id="product-price"
              min="0.001"
              step="0.001"
              type="number"
              {...register('price', {
                valueAsNumber: true,
                required: true,
                min: 0.001,
              })}
            />
            {errors.price && (
              <small className="text-danger">
                Le prix doit être supérieur à zéro.
              </small>
            )}
          </div>
          <div>
            <label className="form-label" htmlFor="product-category">
              Catégorie
            </label>
            <select
              className="form-select"
              id="product-category"
              {...register('category', { required: true })}
            >
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <small className="text-danger">Choisissez une catégorie.</small>
            )}
          </div>
          <div>
            <label className="form-label" htmlFor="product-status">
              Statut
            </label>
            <select
              className="form-select"
              id="product-status"
              {...register('status', { valueAsNumber: true })}
            >
              <option value={1}>En stock</option>
              <option value={0}>Hors stock</option>
            </select>
          </div>
          <div className="form-grid-full">
            <label className="form-label" htmlFor="product-pics">
              Ajouter des photos
            </label>
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="form-control"
              id="product-pics"
              multiple
              type="file"
              {...register('pics', {
                validate: {
                  limit: (files) =>
                    !files ||
                    files.length <= 8 ||
                    'Vous pouvez ajouter 8 photos maximum.',
                  imageTypes: (files) =>
                    !files ||
                    Array.from(files).every((file) =>
                      [
                        'image/jpeg',
                        'image/png',
                        'image/webp',
                        'image/gif',
                      ].includes(file.type),
                    ) ||
                    'Format accepté : JPEG, PNG, WebP ou GIF.',
                },
              })}
            />
            {errors.pics && (
              <small className="text-danger">{errors.pics.message}</small>
            )}
            {product.pics.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mt-3">
                {product.pics.map((image) => (
                  <img
                    alt={product.name}
                    className="product-upload-preview"
                    key={image}
                    src={getBackendAssetUrl(image)}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="form-grid-full">
            <label className="form-label">Tailles (nombres)</label>
            {sizeFields.fields.map((field, index) => (
              <div
                className="d-flex align-items-start gap-2 mb-2"
                key={field.id}
              >
                <input
                  aria-label={`Taille ${index + 1}`}
                  className="form-control"
                  min="0.01"
                  placeholder="Ex. 38"
                  step="any"
                  type="number"
                  {...register(`sizes.${index}.value`, {
                    validate: (value) =>
                      !value.trim() ||
                      (Number.isFinite(Number(value)) && Number(value) > 0) ||
                      'Entrez une taille numérique supérieure à zéro.',
                  })}
                />
                <button
                  aria-label={`Supprimer la taille ${index + 1}`}
                  className="btn btn-outline-dark"
                  onClick={() => sizeFields.remove(index)}
                  title="Supprimer la taille"
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
                {errors.sizes?.[index]?.value?.message && (
                  <small className="text-danger">
                    {errors.sizes[index]?.value?.message}
                  </small>
                )}
              </div>
            ))}
            <button
              className="btn btn-link text-dark px-0"
              onClick={() => sizeFields.append({ value: '' })}
              type="button"
            >
              <Plus size={17} /> Ajouter une taille
            </button>
          </div>
          <div className="form-grid-full">
            <label className="form-label">Couleurs</label>
            {colorFields.fields.map((field, index) => (
              <div
                className="d-flex align-items-start gap-2 mb-2"
                key={field.id}
              >
                <input
                  aria-label={`Couleur ${index + 1}`}
                  className="form-control"
                  maxLength={40}
                  placeholder="Ex. Noir"
                  {...register(`couleurs.${index}.value`, {
                    validate: (value) =>
                      !value.trim() ||
                      value.trim().length <= 40 ||
                      '40 caractères maximum.',
                  })}
                />
                <button
                  aria-label={`Supprimer la couleur ${index + 1}`}
                  className="btn btn-outline-dark"
                  onClick={() => colorFields.remove(index)}
                  title="Supprimer la couleur"
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
                {errors.couleurs?.[index]?.value?.message && (
                  <small className="text-danger">
                    {errors.couleurs[index]?.value?.message}
                  </small>
                )}
              </div>
            ))}
            <button
              className="btn btn-link text-dark px-0"
              onClick={() => colorFields.append({ value: '' })}
              type="button"
            >
              <Plus size={17} /> Ajouter une couleur
            </button>
          </div>
        </div>
        {submitError && (
          <p className="text-danger mt-3" role="alert">
            {submitError}
          </p>
        )}
        <button
          className="hijabi-button mt-4"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Modification…' : 'MODIFIER'}
        </button>
      </form>
    </section>
  )
}
