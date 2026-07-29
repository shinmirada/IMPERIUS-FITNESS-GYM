"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { adminProductsApi } from "@/lib/api-client"
import { Loader2 } from "lucide-react"

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: any | null
  onSuccess: (updatedProduct?: any) => void
}

export function ProductFormDialog({ open, onOpenChange, product, onSuccess }: ProductFormDialogProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    category: "",
    subcategory: "",
    price: "",
    image: "",
    description: "",
    active: true,
    bestseller: false,
    features: [] as string[]
  })

  useEffect(() => {
    if (product) {
      setFormData({
        id: product.id || "",
        name: product.name || "",
        category: product.category || "",
        subcategory: product.subcategory || "",
        price: product.price ? product.price.toString() : "",
        image: product.image || "",
        description: product.description || "",
        active: product.active ?? true,
        bestseller: product.bestseller ?? false,
        features: product.features || []
      })
    } else {
      setFormData({
        id: "",
        name: "",
        category: "",
        subcategory: "",
        price: "",
        image: "",
        description: "",
        active: true,
        bestseller: false,
        features: []
      })
    }
    setError("")
  }, [product, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price)
      }

      let savedProduct;
      if (product) {
        // Edit
        savedProduct = await adminProductsApi.update(product.id, payload)
      } else {
        // Create
        savedProduct = await adminProductsApi.create(payload)
      }
      onSuccess(savedProduct)
      onOpenChange(false)
    } catch (err: any) {
      setError(err.message || "Error al guardar el producto")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-bebas text-2xl text-primary tracking-wider">
            {product ? "Editar Producto" : "Nuevo Producto"}
          </DialogTitle>
          <DialogDescription>
            Completa los detalles del producto para tu tienda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="id">ID / SKU</Label>
              <Input
                id="id"
                required
                disabled={!!product}
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                placeholder="Ej: WHEY-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Proteína Whey"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Input
                id="category"
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Ej: Suplementos"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Precio (COP)</Label>
              <Input
                id="price"
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="Ej: 150000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">URL de Imagen</Label>
            <Input
              id="image"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="https://ejemplo.com/imagen.jpg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Breve descripción del producto..."
              className="resize-none"
              rows={3}
            />
          </div>

          <div className="flex gap-6 mt-4 p-4 border border-yellow-600/30 rounded-lg bg-black/40">
            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={formData.active}
                onCheckedChange={(c) => setFormData({ ...formData, active: c })}
              />
              <Label htmlFor="active" className="cursor-pointer">Activo</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="bestseller"
                checked={formData.bestseller}
                onCheckedChange={(c) => setFormData({ ...formData, bestseller: c })}
              />
              <Label htmlFor="bestseller" className="cursor-pointer">Más Vendido</Label>
            </div>
          </div>

          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="bg-transparent"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="bg-primary text-black hover:bg-primary/90 font-bold">
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {product ? "Guardar Cambios" : "Crear Producto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
