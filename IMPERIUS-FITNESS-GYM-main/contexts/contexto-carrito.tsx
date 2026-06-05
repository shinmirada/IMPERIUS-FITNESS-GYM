"use client"

import {
  createContext, useContext, useState, useEffect, type ReactNode,
} from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/contexts/contexto-autenticacion"
import { cartApi } from "@/lib/api-client"

export interface CartItem {
  id: string           // cartItemId del backend
  productId: string
  name: string
  price: number
  quantity: number
  image?: string
  type: "product" | "membership"
  category?: string
  originalPrice?: number
  discountPercentage?: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "quantity" | "id">) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  total: number
  itemCount: number
  loading: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { user, isAuthenticated } = useAuth()

  // Cargar carrito desde la API al autenticarse
  useEffect(() => {
    if (!isAuthenticated) {
      setItems([])
      return
    }
    fetchCart()
  }, [isAuthenticated, user])

  const fetchCart = async () => {
    try {
      setLoading(true)
      const data = await cartApi.get()
      setItems(mapApiCart(data.items))
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const addItem = async (item: Omit<CartItem, "quantity" | "id">) => {
    if (!isAuthenticated) return
    try {
      const data = await cartApi.add(item.productId, 1)
      setItems(mapApiCart(data.items))
      toast({ title: "Producto agregado", description: item.name, duration: 2000 })
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  const removeItem = async (cartItemId: string) => {
    if (!isAuthenticated) return
    try {
      const data = await cartApi.remove(Number(cartItemId))
      setItems(mapApiCart(data.items))
    } catch { /* silencioso */ }
  }

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (!isAuthenticated) return
    try {
      const data = await cartApi.update(Number(cartItemId), quantity)
      setItems(mapApiCart(data.items))
    } catch { /* silencioso */ }
  }

  const clearCart = async () => {
    if (!isAuthenticated) return
    try {
      await cartApi.clear()
      setItems([])
    } catch { /* silencioso */ }
  }

  /* ─── Mappers ─────────────────────────────────────────────────────── */
  const mapApiCart = (apiItems: any[]): CartItem[] =>
    (apiItems || []).map((i) => ({
      id: String(i.id),
      productId: i.productId,
      name: i.productName,
      price: Number(i.priceAtTime),
      quantity: i.quantity,
      image: i.productImage,
      type: "product" as const,
      category: i.productCategory,
      originalPrice: i.originalPriceAtTime ? Number(i.originalPriceAtTime) : undefined,
    }))

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const itemCount = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQuantity, clearCart,
      total, itemCount, loading,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used within a CartProvider")
  return context
}
