// app/admin/ofertas/page.tsx
"use client"

import { useEffect, useMemo, useState, FormEvent } from "react"
import { OfferSystem, type ProductOffer } from "@/lib/sistema-ofertas"
import { Button } from "@/components/ui/button"
import { productsApi } from "@/lib/api-client"

export default function AdminOfertasPage() {
  const [products, setProducts] = useState<{ id: string; name: string; basePrice: number }[]>([])
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  const [originalPrice, setOriginalPrice] = useState<string>("")
  const [currentPrice, setCurrentPrice] = useState<string>("")
  const [discountPercentage, setDiscountPercentage] = useState<string>("")
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")
  const [title, setTitle] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  const [activeOffers, setActiveOffers] = useState<ProductOffer[]>([])
  const [expiredOffers, setExpiredOffers] = useState<ProductOffer[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  // Cargar productos desde la API
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await productsApi.getAll()
        setProducts(
          data.map((p: any) => ({
            id: p.id,
            name: p.name,
            basePrice: Number(p.price),
          }))
        )
      } catch (error) {
        console.error("Error al cargar productos:", error)
      }
    }
    loadProducts()
  }, [])

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [selectedProductId, products],
  )

  useEffect(() => {
    if (selectedProduct) {
      setOriginalPrice(String(selectedProduct.basePrice))
      setCurrentPrice((prev) => prev || String(selectedProduct.basePrice))
    } else {
      setOriginalPrice("")
      setCurrentPrice("")
    }
  }, [selectedProduct])

  useEffect(() => {
    const orig = Number(originalPrice)
    const curr = Number(currentPrice)
    if (orig > 0 && curr > 0 && curr < orig) {
      const diff = orig - curr
      const pct = Math.round((diff / orig) * 100)
      setDiscountPercentage(String(pct))
    } else if (orig > 0 && curr >= orig) {
      setDiscountPercentage("0")
    }
  }, [originalPrice, currentPrice])

  const recomputeOffers = () => {
    try {
      const now = new Date()
      const active = OfferSystem.getAllActiveOffers()
      let all: ProductOffer[] = []
      if (typeof window !== "undefined") {
        all = JSON.parse(
          localStorage.getItem("imperius_product_offers") || "[]",
        ) as ProductOffer[]
      }
      const expired = all.filter((o) => new Date(o.endDate) < now)
      setActiveOffers(active)
      setExpiredOffers(expired)
    } catch (error) {
      console.error("Error al recalcular ofertas:", error)
    }
  }

  useEffect(() => {
    recomputeOffers()
    const interval = setInterval(() => {
      OfferSystem.updateOffersStatus()
      recomputeOffers()
    }, 20_000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!selectedProduct) {
      setMessage("Selecciona un producto")
      return
    }

    const orig = Number(originalPrice)
    const curr = Number(currentPrice)
    const pct =
      discountPercentage.trim() !== ""
        ? Number(discountPercentage)
        : orig > 0 && curr > 0
        ? Math.round(((orig - curr) / orig) * 100)
        : 0

    if (!orig || !curr || !startDate || !endDate) {
      setMessage("Faltan datos obligatorios (precios o fechas)")
      return
    }

    if (curr >= orig) {
      setMessage("El precio en oferta debe ser menor que el precio original")
      return
    }

    setLoading(true)

    try {
      OfferSystem.createOffer({
        productId: selectedProduct.id,
        originalPrice: orig,
        currentPrice: curr,
        discountPercentage: pct,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        title: title || `Oferta en ${selectedProduct.name}`,
        description:
          description ||
          `Descuento del ${pct}% en ${selectedProduct.name} por tiempo limitado.`,
      })

      recomputeOffers()
      setMessage("✅ Oferta creada/actualizada correctamente")
    } catch (error) {
      console.error("Error creando oferta:", error)
      setMessage("❌ Ocurrió un error al crear la oferta (ver consola).")
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveOffer = (productId: string) => {
    if (!confirm("¿Seguro que quieres eliminar la oferta de este producto?"))
      return
    try {
      OfferSystem.removeOffer(productId)
      recomputeOffers()
      setMessage("✅ Oferta eliminada")
    } catch (error) {
      console.error("Error eliminando oferta:", error)
      setMessage("❌ No se pudo eliminar la oferta")
    }
  }

  const handleRemoveExpiredOffer = (productId: string) => {
    if (!confirm("¿Eliminar definitivamente esta oferta caducada?")) return
    try {
      OfferSystem.removeOffer(productId)
      recomputeOffers()
      setMessage("✅ Oferta caducada eliminada")
    } catch (error) {
      console.error("Error eliminando oferta caducada:", error)
      setMessage("❌ No se pudo eliminar la oferta caducada")
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bebas text-primary tracking-wider">
          Gestión de Ofertas
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Crea, administra y revisa las ofertas activas y caducadas de la tienda.
        </p>
      </div>

      {message && (
        <div className="border border-yellow-600/30 rounded-lg px-4 py-3 text-sm bg-yellow-600/10 text-yellow-300">
          {message}
        </div>
      )}

      {/* FORMULARIO CREAR / ACTUALIZAR OFERTA */}
      <div className="bg-black/50 border border-yellow-600/30 rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-white">
          Crear / Actualizar Oferta
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Producto */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Producto
              <span className="text-red-400 ml-1">*</span>
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full border border-yellow-600/30 rounded-lg px-3 py-2.5 text-sm bg-black/60 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
            >
              <option value="">Selecciona un producto</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (base: ${p.basePrice.toLocaleString("es-CO")})
                </option>
              ))}
            </select>
          </div>

          {/* Precios */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Precio original
                <span className="text-red-400 ml-1">*</span>
              </label>
              <input
                type="number"
                min={0}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full border border-yellow-600/30 rounded-lg px-3 py-2.5 text-sm bg-black/60 text-white placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                placeholder="Ej: 100000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Precio en oferta
                <span className="text-red-400 ml-1">*</span>
              </label>
              <input
                type="number"
                min={0}
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
                className="w-full border border-yellow-600/30 rounded-lg px-3 py-2.5 text-sm bg-black/60 text-white placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                placeholder="Ej: 90000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                % de descuento
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
                className="w-full border border-yellow-600/30 rounded-lg px-3 py-2.5 text-sm bg-black/60 text-white placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                placeholder="Se calcula automático"
              />
            </div>
          </div>

          {/* Fechas */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Fecha y hora de inicio
                <span className="text-red-400 ml-1">*</span>
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-yellow-600/30 rounded-lg px-3 py-2.5 text-sm bg-black/60 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors [color-scheme:dark]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Fecha y hora de fin
                <span className="text-red-400 ml-1">*</span>
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-yellow-600/30 rounded-lg px-3 py-2.5 text-sm bg-black/60 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors [color-scheme:dark]"
              />
            </div>
          </div>
    
          <div className="pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary text-black hover:bg-primary/90 font-bold"
            >
              {loading ? "Guardando..." : "Crear / Actualizar Oferta"}
            </Button>
          </div>
        </form>
      </div>

      {/* LISTA DE OFERTAS ACTIVAS */}
      <div className="bg-black/50 border border-yellow-600/30 rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-emerald-400">
          Ofertas Activas
        </h2>

        {activeOffers.length === 0 ? (
          <p className="text-sm text-gray-500">
            No hay ofertas activas en este momento.
          </p>
        ) : (
          <div className="space-y-3">
            {activeOffers.map((offer) => {
              const product =
                products.find((p) => p.id === offer.productId) || null
              const start = new Date(offer.startDate)
              const end = new Date(offer.endDate)

              return (
                <div
                  key={offer.productId}
                  className="border border-emerald-500/30 rounded-lg px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-emerald-500/5"
                >
                  <div>
                    <div className="font-medium text-white">
                      {product ? product.name : offer.productId}
                    </div>
                    <div className="text-sm text-gray-300">
                      <div>
                        Precio original:{" "}
                        <span className="line-through text-gray-500">
                          ${offer.originalPrice.toLocaleString("es-CO")}
                        </span>{" "}
                        | Oferta:{" "}
                        <span className="font-semibold text-emerald-400">
                          ${offer.currentPrice.toLocaleString("es-CO")}
                        </span>{" "}
                        ({offer.discountPercentage}%)
                      </div>
                      <div className="text-xs mt-1 text-gray-500">
                        Desde: {start.toLocaleString("es-CO")} <br />
                        Hasta: {end.toLocaleString("es-CO")}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveOffer(offer.productId)}
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10 bg-transparent"
                  >
                    Eliminar oferta
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* LISTA DE OFERTAS CADUCADAS */}
      <div className="bg-black/50 border border-yellow-600/30 rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-red-400">
          Ofertas Caducadas
        </h2>

        {expiredOffers.length === 0 ? (
          <p className="text-sm text-gray-500">
            Aún no hay ofertas caducadas registradas.
          </p>
        ) : (
          <div className="space-y-3">
            {expiredOffers.map((offer) => {
              const product =
                products.find((p) => p.id === offer.productId) || null
              const start = new Date(offer.startDate)
              const end = new Date(offer.endDate)

              return (
                <div
                  key={offer.productId + "_expired"}
                  className="border border-red-500/30 rounded-lg px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-red-500/5"
                >
                  <div>
                    <div className="font-medium text-white">
                      {product ? product.name : offer.productId}
                    </div>
                    <div className="text-sm text-gray-300">
                      <div>
                        Último precio en oferta:{" "}
                        <span className="font-semibold text-yellow-400">
                          ${offer.currentPrice.toLocaleString("es-CO")}
                        </span>{" "}
                        ({offer.discountPercentage}%)
                      </div>
                      <div className="text-xs mt-1 text-gray-500">
                        Vigencia: {start.toLocaleString("es-CO")} —{" "}
                        {end.toLocaleString("es-CO")}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveExpiredOffer(offer.productId)}
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10 bg-transparent"
                  >
                    Eliminar
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
