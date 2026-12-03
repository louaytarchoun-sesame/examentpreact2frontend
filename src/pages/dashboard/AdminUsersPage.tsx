import { useEffect, useState } from 'react'
import type { Client } from '../../models/Client.ts'
import PageTable from '../../components/PageTable.tsx'
import { clientService } from '../../services/clientService.ts'

export default function AdminUsersPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    clientService
      .getClients()
      .then((result) => {
        if (active) setClients(result)
      })
      .catch(() => {
        if (active) setError('Impossible de charger les clients.')
      })
    return () => {
      active = false
    }
  }, [])

  const rows = clients.map((client) => {
    const user = typeof client.user === 'string' ? null : client.user
    return {
      ID: client._id,
      Username: user?.username,
      Fullname: user?.fullname,
      Email: user?.email,
      Status: user?.status === 1 ? 'Activé' : 'Désactivé',
    }
  })

  return (
    <>
      <h2 className="h4 mb-3">Clients</h2>
      {error && <p className="text-danger">{error}</p>}
      <PageTable
        columns={['ID', 'Username', 'Fullname', 'Email', 'Status']}
        rows={rows}
      />
    </>
  )
}
