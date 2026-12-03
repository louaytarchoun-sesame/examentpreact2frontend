import { useEffect, useState } from 'react'
import { Pencil, Trash2, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import type { Category } from '../../models/Category'
import { categoryService } from '../../services/categoryService'

interface CategoryForm {
  name: string
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryForm>({ defaultValues: { name: '' } })

  async function loadCategories() {
    setError('')
    try {
      setCategories(await categoryService.getCategories())
    } catch {
      setError('Impossible de charger les catégories.')
    } finally {
      setLoading(false)
    }
  }

  // Async service results intentionally update this page's local view state.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    void loadCategories()
  }, [])

  async function saveCategory(values: CategoryForm) {
    setError('')
    try {
      if (editingId) {
        const updated = await categoryService.updateCategory(editingId, {
          name: values.name.trim(),
        })
        setCategories((current) =>
          current.map((category) =>
            category._id === editingId ? updated : category,
          ),
        )
      } else {
        const created = await categoryService.addCategory({
          name: values.name.trim(),
        })
        setCategories((current) => [...current, created])
      }
      cancelEdit()
    } catch {
      setError('Impossible d’enregistrer la catégorie.')
    }
  }

  function startEdit(category: Category) {
    setEditingId(category._id)
    reset({ name: category.name })
  }

  function cancelEdit() {
    setEditingId(null)
    reset({ name: '' })
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Supprimer « ${category.name} » ?`)) return
    try {
      await categoryService.deleteCategory(category._id)
      setCategories((current) =>
        current.filter((entry) => entry._id !== category._id),
      )
      if (editingId === category._id) cancelEdit()
    } catch {
      setError('Impossible de supprimer cette catégorie.')
    }
  }

  return (
    <section>
      <h2 className="h4 mb-3">Catégories</h2>
      <form
        className="d-flex align-items-start gap-2 mb-4"
        onSubmit={handleSubmit(saveCategory)}
      >
        <div className="grow">
          <label className="form-label" htmlFor="category-name">
            Nom
          </label>
          <input
            className="form-control"
            id="category-name"
            {...register('name', {
              required: 'Le nom est obligatoire.',
              minLength: { value: 2, message: 'Minimum 2 caractères.' },
              maxLength: { value: 80, message: 'Maximum 80 caractères.' },
            })}
          />
          {errors.name && (
            <small className="text-danger">{errors.name.message}</small>
          )}
        </div>
        <button
          className="hijabi-button mt-4"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? 'Enregistrement…'
            : editingId
              ? 'Modifier'
              : 'Ajouter'}
        </button>
        {editingId && (
          <button
            aria-label="Annuler la modification"
            className="btn btn-link text-dark mt-4"
            onClick={cancelEdit}
            title="Annuler"
            type="button"
          >
            <X size={20} />
          </button>
        )}
      </form>
      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="text-secondary">Chargement…</p>
      ) : categories.length === 0 ? (
        <p className="text-secondary">Aucune catégorie.</p>
      ) : (
        <div className="page-table-wrap">
          <table className="page-table table table-striped table-sm">
            <thead>
              <tr>
                <th>Catégorie</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category._id}>
                  <td>{category.name}</td>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <button
                        aria-label={`Modifier ${category.name}`}
                        className="btn btn-link p-0"
                        onClick={() => startEdit(category)}
                        type="button"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        aria-label={`Supprimer ${category.name}`}
                        className="btn btn-link text-danger p-0"
                        onClick={() => void deleteCategory(category)}
                        type="button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
