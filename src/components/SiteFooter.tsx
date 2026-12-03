import { Camera, Music2, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

const menuLinks = [
  ['Accueil', '/home'],
  ['Tous les produits', '/categorie/tous'],
  ['Hijab & Khimars', '/categorie/Hijab%20%26%20Khimars'],
  ['Prix mini', '/categorie/Prix%20mini'],
  ['Promo', '/categorie/Promo'],
] as const

export default function SiteFooter() {
  return (
    <footer className="site-footer bgc Cinzel">
      <div className="container py-5">
        <div className="row g-4 text-center">
          <section className="col-12 col-md-4 d-flex flex-column">
            <h2 className="footer-heading">Informations</h2>
            <a href="#mentions">Mentions légales</a>
            <a href="#conditions">Conditions générales de vente</a>
            <a href="#retours">Politique de retour</a>
            <a href="#confidentialite">Politique de confidentialité</a>
            <a href="mailto:contact@hijabify.tn">Contact</a>
          </section>
          <section className="col-12 col-md-4 d-flex flex-column">
            <h2 className="footer-heading">Menu principal</h2>
            {menuLinks.map(([label, path]) => <Link key={label} to={path}>{label}</Link>)}
            <div aria-label="Réseaux sociaux" className="footer-socials">
              <a aria-label="Facebook" href="#facebook"><UsersRound size={22} /></a>
              <a aria-label="Instagram" href="#instagram"><Camera size={22} /></a>
              <a aria-label="TikTok" href="#tiktok"><Music2 size={22} /></a>
            </div>
            <small>© 2026, HIJABIFY</small>
          </section>
          <section className="col-12 col-md-4 d-flex flex-column">
            <h2 className="footer-heading">Mon compte</h2>
            <Link to="/login">Mon compte</Link>
            <Link to="/panier">Mes commandes</Link>
            <a href="#suivi">Suivre mon colis</a>
            <a href="#adresses">Mes adresses</a>
          </section>
        </div>
      </div>
    </footer>
  )
}