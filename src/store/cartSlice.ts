import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Product } from '../models/Product'

export interface CartItem {
  key: string
  productId: string
  product: Product
  quantity: number
  size: number | null
  color: string | null
}

interface CartState {
  items: CartItem[]
}

interface AddToCartPayload {
  product: Product
  quantity?: number
  size?: number | null
  color?: string | null
}

function readStoredItems(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const items: unknown = JSON.parse(window.localStorage.getItem('cartItems') || '[]')
    return Array.isArray(items) ? items as CartItem[] : []
  } catch {
    return []
  }
}

function makeCartKey(productId: string, size: number | null, color: string | null): string {
  return `${productId}:${size ?? ''}:${color ?? ''}`
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: readStoredItems() } as CartState,
  reducers: {
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const { product, quantity = 1, size = null, color = null } = action.payload
      const productId = product._id
      const key = makeCartKey(productId, size, color)
      const existing = state.items.find((item) => item.key === key)

      if (existing) existing.quantity += quantity
      else state.items.push({ key, productId, product, quantity, size, color })
    },
    setCartQuantity(state, action: PayloadAction<{ key: string; quantity: number }>) {
      const { key, quantity } = action.payload
      const item = state.items.find((entry) => entry.key === key)
      if (item && quantity > 0) item.quantity = quantity
      else if (item) state.items = state.items.filter((entry) => entry.key !== key)
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.key !== action.payload)
    },
    clearCart(state) {
      state.items = []
    },
  },
})

export const { addToCart, setCartQuantity, removeFromCart, clearCart } = cartSlice.actions
export const selectCartItems = (state: { cart: CartState }): CartItem[] => state.cart.items
export const selectCartCount = (state: { cart: CartState }): number => state.cart.items.reduce(
  (count, item) => count + item.quantity,
  0,
)
export const selectCartTotal = (state: { cart: CartState }): number => state.cart.items.reduce(
  (total, item) => total + Number(item.product.price) * item.quantity,
  0,
)
export default cartSlice.reducer