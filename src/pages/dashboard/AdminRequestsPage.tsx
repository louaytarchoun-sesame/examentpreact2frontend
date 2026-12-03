import PageTable from '../../components/PageTable.tsx'

export default function AdminRequestsPage() {
  return (
    <>
      <h2 className="h4 mb-3">Demandes</h2>
      <p className="text-secondary">
        Aucun endpoint de demandes n’est disponible dans le backend.
      </p>
      <PageTable
        columns={['#', 'Nom', 'Email', 'Téléphone', 'Validation']}
        rows={[]}
      />
    </>
  )
}
