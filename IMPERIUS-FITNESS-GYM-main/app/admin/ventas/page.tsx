"use client"

import { useEffect, useState } from "react"
import { adminPurchasesApi } from "@/lib/api-client"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useToast } from "@/components/ui/use-toast"
import { ShoppingCart } from "lucide-react"

export default function AdminVentas() {
  const [purchases, setPurchases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        setLoading(true)
        const data = await adminPurchasesApi.getAll()
        setPurchases(data)
      } catch (error) {
        console.error("Error al cargar ventas:", error)
        toast({
          title: "Error",
          description: "No se pudieron cargar las ventas.",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }
    fetchPurchases()
  }, [])

  const formatCurrency = (value: number) =>
    value.toLocaleString("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 })

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShoppingCart className="h-7 w-7 text-primary" />
        <h1 className="text-3xl font-bebas text-primary tracking-wider">Historial de Ventas</h1>
      </div>

      <div className="bg-black/50 border border-yellow-600/30 rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-primary/10">
            <TableRow className="border-yellow-600/30">
              <TableHead className="text-primary font-semibold">ID</TableHead>
              <TableHead className="text-primary font-semibold">Cliente</TableHead>
              <TableHead className="text-primary font-semibold">Email</TableHead>
              <TableHead className="text-primary font-semibold">Productos</TableHead>
              <TableHead className="text-primary font-semibold">Total</TableHead>
              <TableHead className="text-primary font-semibold">Método Pago</TableHead>
              <TableHead className="text-primary font-semibold">Estado</TableHead>
              <TableHead className="text-primary font-semibold">Fecha</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-400">
                  Cargando ventas...
                </TableCell>
              </TableRow>
            ) : purchases.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-400">
                  No hay ventas registradas aún.
                </TableCell>
              </TableRow>
            ) : (
              purchases.map((p) => (
                <TableRow key={p.id} className="border-yellow-600/10 hover:bg-white/5">
                  <TableCell className="font-mono text-xs text-gray-400">#{p.id}</TableCell>
                  <TableCell className="font-medium">{p.userName || "—"}</TableCell>
                  <TableCell className="text-gray-300 text-sm">{p.userEmail || "—"}</TableCell>
                  <TableCell>
                    <div className="text-sm space-y-0.5">
                      {p.items?.map((item: any, idx: number) => (
                        <div key={idx} className="text-gray-300">
                          {item.productName} <span className="text-gray-500">x{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-primary">
                    {formatCurrency(p.total)}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-300">
                      {p.paymentMethod || "N/A"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      p.status === "COMPLETED" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"
                    }`}>
                      {p.status === "COMPLETED" ? "Completada" : p.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-300">
                    {p.createdAt ? formatDate(p.createdAt) : "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
