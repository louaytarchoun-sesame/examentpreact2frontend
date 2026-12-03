import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../models/Product'
import { getBackendAssetUrl } from '../utils/assets'

interface ProductCardProps {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  const image = product.pics[0] ? getBackendAssetUrl(product.pics[0]) : '/images/cardimg.jpg'
  const price = Number(product.price) || 0

  return (
    <Link className="product-card Cinzel" to={`/article/${product._id}`}>
      <img alt={product.name} loading="lazy" src={image} />
      <span className="product-card-name">{product.name}</span>
      <span className="product-card-price">{price.toFixed(3)} TND</span>
    </Link>
  )
}

export default memo(ProductCard)