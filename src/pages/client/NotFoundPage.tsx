import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="error-copy page-container">
      <div aria-label="404" className="error-container">
        <span>4</span>
        <span>0</span>
        <span>4</span>
      </div>
      <h1 className="page-title">Oups ! Cette page est introuvable.</h1>
      <Link className="hijabi-button mt-3" to="/home">
        RETOUR À L’ACCUEIL
      </Link>
    </main>
  )
}
