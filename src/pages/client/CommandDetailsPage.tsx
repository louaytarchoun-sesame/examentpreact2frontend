import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Command } from '../../models/Command.ts'
import type { Product } from '../../models/Product.ts'
import PageTable from '../../components/PageTable.tsx'
import { commandService } from '../../services/commandService.ts'

export default function CommandDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const [command, setCommand] = useState<Command | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!id)
      return () => {
        active = false
      }
    commandService
      .getCommandById(id)
      .then((result) => {
        if (active) setCommand(result)
      })
      .catch(() => {
        if (active) setError('Impossible de charger la commande.')
      })
    return () => {
      active = false
    }
  }, [id])

  const rows = (command?.Products ?? []).map((item) => {
    const product = typeof item._id === 'object' ? (item._id as Product) : null
    const client = command?.client
    const clientUser =
      typeof client === 'object' && client ? client.user : client
    const clientName =
      typeof clientUser === 'object' && clientUser
        ? clientUser.username
        : clientUser
    const category = product?.category
    return {
      ID: product?._id ?? String(item._id),
      Name: product?.name,
      Category: typeof category === 'string' ? category : category?.name,
      Quantity: item.qte,
      Price: `${Number(item.price).toFixed(3)} TND`,
      Client: clientName,
    }
  })

  return (
    <>
      <h2 className="h4 mb-3">Commande {id}</h2>
      {error && <p className="text-danger">{error}</p>}
      {!command && !error && (
        <p className="text-secondary">Chargement de la commande…</p>
      )}
      <PageTable
        columns={['ID', 'Name', 'Category', 'Quantity', 'Price', 'Client']}
        rows={rows}
      />
    </>
  )
}
