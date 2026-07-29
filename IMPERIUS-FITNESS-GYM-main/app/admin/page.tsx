"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Package, ShoppingCart } from "lucide-react"
import useSWR from "swr"
import { fetcher } from "@/lib/api-client"

export default function AdminDashboard() {
  const { data: users = [], isLoading: loadingUsers } = useSWR<any[]>("/api/admin/users", fetcher)
  const { data: products = [], isLoading: loadingProducts } = useSWR<any[]>("/api/admin/products", fetcher)
  const { data: purchases = [], isLoading: loadingPurchases } = useSWR<any[]>("/api/admin/purchases", fetcher)

  const loading = loadingUsers || loadingProducts || loadingPurchases
  const stats = {
    users: users.length,
    products: products.length,
    orders: purchases.length
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bebas text-primary tracking-wider">Resumen General</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-black/50 border-yellow-600/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium text-gray-200">Usuarios Registrados</CardTitle>
            <Users className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {loading ? "..." : stats.users}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/50 border-yellow-600/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium text-gray-200">Productos en Catálogo</CardTitle>
            <Package className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {loading ? "..." : stats.products}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/50 border-yellow-600/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium text-gray-200">Ventas Totales</CardTitle>
            <ShoppingCart className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {loading ? "..." : stats.orders}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
