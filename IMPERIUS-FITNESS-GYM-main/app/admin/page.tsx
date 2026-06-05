"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Package, ShoppingCart } from "lucide-react"
import { adminUsersApi, productsApi, adminPurchasesApi } from "@/lib/api-client"

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    orders: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [users, products, purchases] = await Promise.all([
          adminUsersApi.getAll(),
          productsApi.getAll(),
          adminPurchasesApi.getAll()
        ])
        setStats({
          users: users.length,
          products: products.length,
          orders: purchases.length
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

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
