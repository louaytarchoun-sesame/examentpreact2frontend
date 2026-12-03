import { memo, useMemo, useState, type ReactNode } from 'react'

export type TableRow = Record<string, ReactNode>

interface PageTableProps {
  columns: string[]
  rows: TableRow[]
  rowKey?: string
}

function PageTable({ columns, rows, rowKey = 'id' }: PageTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  const filteredRows = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase()
    if (!query) return rows

    return rows.filter((row) => columns.some((column) => {
      const value = row[column]
      return (typeof value === 'string' || typeof value === 'number')
        && String(value).toLocaleLowerCase().includes(query)
    }))
  }, [columns, rows, searchTerm])
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const activePage = Math.min(currentPage, pageCount)
  const visibleRows = useMemo(() => {
    const start = (activePage - 1) * pageSize
    return filteredRows.slice(start, start + pageSize)
  }, [filteredRows, activePage])

  return (
    <div>
      {rows.length > 0 && <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-2 mb-3">
        <div>
          <label className="form-label small mb-1" htmlFor="table-search">Rechercher dans le tableau</label>
          <input className="form-control form-control-sm" id="table-search" onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1) }} type="search" value={searchTerm} />
        </div>
        <span className="small text-secondary">{filteredRows.length} résultat{filteredRows.length === 1 ? '' : 's'}</span>
      </div>}
      {visibleRows.length ? <div className="page-table-wrap">
        <table className="page-table table table-striped table-sm">
          <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
          <tbody>
            {visibleRows.map((row, index) => (
              <tr key={String(row[rowKey] ?? index)}>
                {columns.map((column) => <td key={column}>{row[column] ?? '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div> : <p className="text-secondary">Aucun résultat.</p>}
      {filteredRows.length > pageSize && <nav aria-label="Pagination du tableau" className="d-flex align-items-center justify-content-center gap-3 mt-3">
        <button className="btn btn-outline-dark btn-sm" disabled={activePage === 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} type="button">Précédent</button>
        <span aria-live="polite" className="small">Page {activePage} sur {pageCount}</span>
        <button className="btn btn-outline-dark btn-sm" disabled={activePage === pageCount} onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} type="button">Suivant</button>
      </nav>}
    </div>
  )
}

export default memo(PageTable)