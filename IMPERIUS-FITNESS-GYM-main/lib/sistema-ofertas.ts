// lib/sistema-ofertas.ts
// Capa de compatibilidad — toda la lógica de ofertas ahora vive en el backend

import { offersApi } from "@/lib/api-client"

export interface ProductOffer {
  productId: string
  originalPrice: number
  currentPrice: number
  discountPercentage: number
  startDate: string
  endDate: string
  isActive: boolean
  title?: string
  description?: string
  id?: number
}

export interface OfferNotification {
  id: string
  type: "OFFER"
  title: string
  message: string
  productId: string
  timestamp: string
  read: boolean
}

/* ─── API async ──────────────────────────────────────────────────── */
export async function getAllActiveOffersAsync(): Promise<ProductOffer[]> {
  const data = await offersApi.getActive()
  return (data || []).map(mapApiOffer)
}

export async function getAllOffersAsync(): Promise<ProductOffer[]> {
  const data = await offersApi.getAll()
  return (data || []).map(mapApiOffer)
}

export async function createOfferAsync(offer: {
  productId: string
  currentPrice: number
  discountPercentage: number
  startDate: string
  endDate: string
  title?: string
  description?: string
}): Promise<ProductOffer> {
  const data = await offersApi.create(offer)
  return mapApiOffer(data)
}

export async function deleteOfferAsync(offerId: number): Promise<void> {
  await offersApi.delete(offerId)
}

/* ─── Compatibilidad síncrona (devuelven stubs) ──────────────────── */
export class OfferSystem {
  static getAllActiveOffers(): ProductOffer[] { return [] }
  static getActiveOffer(_productId: string): ProductOffer | null { return null }
  static createOffer(_offer: any): void { /* no-op — usar createOfferAsync */ }
  static removeOffer(_productId: string): void { /* no-op — usar deleteOfferAsync */ }
  static updateOffersStatus(): void { /* no-op — backend lo maneja */ }
  static getUserNotifications(_userId: string): OfferNotification[] { return [] }
  static markNotificationAsRead(_userId: string, _id: string): void { /* no-op */ }
  static getOfferStats() {
    return { totalOffers: 0, activeOffers: 0, expiredOffers: 0, upcomingOffers: 0, averageDiscount: 0 }
  }
}

/* ─── Helpers ─────────────────────────────────────────────────────── */
function mapApiOffer(o: any): ProductOffer {
  return {
    id: o.id,
    productId: o.productId,
    originalPrice: Number(o.originalPrice),
    currentPrice: Number(o.currentPrice),
    discountPercentage: o.discountPercentage,
    startDate: o.startDate,
    endDate: o.endDate,
    isActive: o.active,
    title: o.title,
    description: o.description,
  }
}
