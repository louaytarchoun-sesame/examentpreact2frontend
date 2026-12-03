import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import type { Category } from '../../models/Category'
import { categoryService } from '../../services/categoryService'
import { productService } from '../../services/productService'
import { uploadService } from '../../services/uploadService'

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

export default function AddProductPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const navigate = useNavigate()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductForm>({
    defaultValues: {
      qte: 0,
      price: 0,
      status: 1,
      sizes: [{ value: '' }],
      couleurs: [{ value: '' }],
    },
  })
  const sizeFields = useFieldArray({ control, name: 'sizes' })
  const colorFields = useFieldArray({ control, name: 'couleurs' })

  useEffect(() => {
    let active = true
    categoryService
      .getCategories()
      .then((result) => {
        if (active) setCategories(result)
      })
      .catch(() => {
        if (active) setLoadError('Impossible de charger les catégories.')
      })
    return () => {
      active = false
    }
  }, [])

  async function submitProduct(values: ProductForm) {
    setSubmitError('')
    try {
      const pics = await uploadService.uploadImages(
        Array.from(values.pics ?? []),
      )
      await productService.addProduct({
        name: values.name.trim(),
        description: values.description.trim(),
        qte: values.qte,
        price: values.price,
        category: values.category,
        status: values.status,
        pics,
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
        comments: [],
      })
      navigate('/dashboard-admin/produits')
    } catch {
      setSubmitError(
        'Impossible de créer le produit. Vérifiez les informations saisies.',
      )
    }
  }

  return (
    <section>
      <h2 className="h4 mb-3">Ajouter Produit</h2>
      {loadError && (
        <p className="text-danger" role="alert">
          {loadError}
        </p>
      )}
      <form className="dashboard-form" onSubmit={handleSubmit(submitProduct)}>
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
                required: 'La quantité est obligatoire.',
                min: {
                  value: 0,
                  message: 'La quantité ne peut pas être négative.',
                },
              })}
            />
            {errors.qte && (
              <small className="text-danger">{errors.qte.message}</small>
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
                required: 'Le prix est obligatoire.',
                min: {
                  value: 0.001,
                  message: 'Le prix doit être supérieur à zéro.',
                },
              })}
            />
            {errors.price && (
              <small className="text-danger">{errors.price.message}</small>
            )}
          </div>
          <div>
            <label className="form-label" htmlFor="product-category">
              Catégorie
            </label>
            <select
              className="form-select"
              id="product-category"
              {...register('category', {
                required: 'Choisissez une catégorie.',
              })}
            >
              <option value="">Sélectionner</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <small className="text-danger">{errors.category.message}</small>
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
              Photos du produit
            </label>
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="form-control"
              id="product-pics"
              multiple
              type="file"
              {...register('pics', {
                required: 'Ajoutez au moins une photo.',
                validate: {
                  limit: (files) =>
                    files.length <= 8 ||
                    'Vous pouvez envoyer 8 photos maximum.',
                  imageTypes: (files) =>
                    Array.from(files).every((file) =>
                      [
                        'image/jpeg',
                        'image/png',
                        'image/webp',
                        'image/gif',
                      ].includes(file.type),
                    ) || 'Format accepté : JPEG, PNG, WebP ou GIF.',
                },
              })}
            />
            {errors.pics && (
              <small className="text-danger">{errors.pics.message}</small>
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
          disabled={isSubmitting || categories.length === 0}
          type="submit"
        >
          {isSubmitting ? 'Création…' : 'AJOUTER'}
        </button>
      </form>
    </section>
  )
}
