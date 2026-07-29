"use client"

import { useEffect, useState } from "react"
import { productsApi, adminProductsApi } from "@/lib/api-client"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Trash2, Edit, Plus, Image as ImageIcon } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Image from "next/image"
import useSWR, { mutate } from "swr"
import { fetcher } from "@/lib/api-client"

import { ProductFormDialog } from "@/components/dialogo-producto"

export default function AdminProductos() {
  const { data: products = [], isLoading: loading } = useSWR<any[]>("/api/admin/products", fetcher)
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const { toast } = useToast()

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer.")) return
    try {
      await adminProductsApi.delete(id)
      mutate("/api/admin/products", (current: any[] = []) => current.filter(p => p.id !== id), { revalidate: true })
      mutate("/api/products", (current: any[] = []) => current.filter(p => p.id !== id), { revalidate: true })
      toast({ title: "Producto eliminado", description: "El producto ha sido borrado correctamente." })
    } catch (error) {
      toast({ title: "Error", description: "No se pudo eliminar el producto.", variant: "destructive" })
    }
  }

  const handleCreateNew = () => {
    setSelectedProduct(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (product: any) => {
    setSelectedProduct(product)
    setIsDialogOpen(true)
  }

  const handleFormSuccess = (updatedProduct?: any) => {
    if (updatedProduct) {
      // Optimistic update
      const updateFn = (current: any[] = []) => {
        const exists = current.find(p => p.id === updatedProduct.id)
        if (exists) return current.map(p => p.id === updatedProduct.id ? updatedProduct : p)
        return [...current, updatedProduct]
      }
      mutate("/api/admin/products", updateFn, { revalidate: true })
      
      // For public store (only active ones)
      const updatePublicFn = (current: any[] = []) => {
        if (!updatedProduct.active) return current.filter(p => p.id !== updatedProduct.id)
        const exists = current.find(p => p.id === updatedProduct.id)
        if (exists) return current.map(p => p.id === updatedProduct.id ? updatedProduct : p)
        return [...current, updatedProduct]
      }
      mutate("/api/products", updatePublicFn, { revalidate: true })
    } else {
      mutate("/api/admin/products")
      mutate("/api/products")
    }
    toast({ title: "Éxito", description: "Producto guardado correctamente." })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bebas text-primary tracking-wider">Gestión de Productos</h1>
        <Button onClick={handleCreateNew} className="bg-primary text-black font-bold hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Producto
        </Button>
      </div>

      <div className="bg-black/50 border border-yellow-600/30 rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-primary/10">
            <TableRow className="border-yellow-600/30">
              <TableHead className="text-primary font-semibold w-16">Img</TableHead>
              <TableHead className="text-primary font-semibold">ID</TableHead>
              <TableHead className="text-primary font-semibold">Nombre</TableHead>
              <TableHead className="text-primary font-semibold">Categoría</TableHead>
              <TableHead className="text-primary font-semibold">Precio</TableHead>
              <TableHead className="text-primary font-semibold">Estado</TableHead>
              <TableHead className="text-primary font-semibold text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-400">
                  Cargando productos...
                </TableCell>
              </TableRow>
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-400">
                  No hay productos registrados.
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => (
                <TableRow key={p.id} className="border-yellow-600/10 hover:bg-white/5">
                  <TableCell>
                    <div className="h-10 w-10 relative rounded overflow-hidden bg-gray-900 border border-yellow-600/30 flex items-center justify-center">
                      {p.image ? (
                        <Image src={p.image} alt={p.name} fill className="object-cover" />
                      ) : (
                        <ImageIcon className="h-4 w-4 text-gray-500" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-gray-400">{p.id}</TableCell>
                  <TableCell className="font-medium max-w-[200px] truncate" title={p.name}>{p.name}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell className="font-semibold text-primary">
                    ${parseFloat(p.price).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      p.active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}>
                      {p.active ? "Activo" : "Inactivo"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10" 
                        title="Editar"
                        onClick={() => handleEdit(p)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10" 
                        title="Eliminar"
                        onClick={() => handleDelete(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ProductFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        product={selectedProduct}
        onSuccess={handleFormSuccess}
      />
    </div>
  )
}
