import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Command } from '../../models/Command.ts'
import PageTable from '../../components/PageTable.tsx'
import { commandService } from '../../services/commandService.ts'

function clientUsername(command: Command): string {
  if (typeof command.client === 'string') return command.client
  const user = command.client.user
  return typeof user === 'string' ? user : user.username
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Command[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    commandService
      .getCommands()
      .then((result) => {
        if (active) setOrders(result)
      })
      .catch(() => {
        if (active) setError('Impossible de charger les commandes.')
      })
    return () => {
      active = false
    }
  }, [])

  const rows = orders.map((order) => ({
    ID: <Link to={`/dashboard-admin/command/${order._id}`}>{order._id}</Link>,
    'Client username': clientUsername(order),
    'Date creation': order.date_cmmd
      ? new Date(order.date_cmmd).toLocaleDateString()
      : '—',
    Status: order.status,
    Validation:
      order.status === 1 ? <span className="text-success">✓</span> : '—',
  }))

  return (
    <>
      <h2 className="h4 mb-3">Commandes</h2>
      {error && <p className="text-danger">{error}</p>}
      <PageTable
        columns={[
          'ID',
          'Client username',
          'Date creation',
          'Status',
          'Validation',
        ]}
        rows={rows}
      />
    </>
  )
}
