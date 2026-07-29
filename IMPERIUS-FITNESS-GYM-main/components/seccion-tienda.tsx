"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, ChevronLeft, ChevronRight, Star, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { ProductQuickView } from "./vista-rapida-producto"
import { CalificacionEstrellas } from "./calificacion-estrellas"
import { productsApi } from "@/lib/api-client"

export function ShopSection() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [showQuickView, setShowQuickView] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  const loadFeaturedProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await productsApi.getFeatured()
      setFeaturedProducts(data || [])
    } catch (e: any) {
      console.error("Error cargando productos destacados:", e)
      setError("No se pudieron cargar los productos destacados.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeaturedProducts()
  }, [])

  // Carrusel automático
  useEffect(() => {
    if (!isAutoPlaying || featuredProducts.length === 0) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredProducts.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [isAutoPlaying, featuredProducts.length])

  // ⭐ Sincronizar el carrusel con las ofertas activas - Buscar el primer producto con oferta
  useEffect(() => {
    if (featuredProducts.length === 0) return

    const productWithOfferIndex = featuredProducts.findIndex(p => p.activeOffer != null)
    
    if (productWithOfferIndex !== -1) {
      setCurrentIndex(productWithOfferIndex)
      setIsAutoPlaying(true)
    }
  }, [featuredProducts])

  const handleProductClick = (product: any) => {
    setSelectedProduct(product)
    setShowQuickView(true)
  }

  const goToNext = () => {
    if (featuredProducts.length === 0) return
    setCurrentIndex((prev) => (prev + 1) % featuredProducts.length)
    setIsAutoPlaying(false)
  }

  const goToPrevious = () => {
    if (featuredProducts.length === 0) return
    setCurrentIndex((prev) => (prev - 1 + featuredProducts.length) % featuredProducts.length)
    setIsAutoPlaying(false)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
    setIsAutoPlaying(false)
  }

  const getVisibleProducts = () => {
    if (featuredProducts.length === 0) return []
    const visible: { product: any; offset: number }[] = []
    for (let i = -1; i <= 1; i++) {
      const index = (currentIndex + i + featuredProducts.length) % featuredProducts.length
      visible.push({ product: featuredProducts[index], offset: i })
    }
    return visible
  }

  return (
    <>
      <section
        id="tienda"
        className="relative py-20 md:py-24 overflow-hidden"
        style={{
          backgroundImage: "url('/fondos/fondo-tienda-ladrillo.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Capa oscura para contraste */}
        <div className="absolute inset-0 bg-black/45" />

        {/* Difuminado con sección anterior */}
        <div className="pointer-events-none absolute -top-40 left-0 right-0 h-40 section-fade-light-to-dark z-10" />

        <div className="container mx-auto px-4 relative z-20">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-3 mb-3">
              <div className="h-1 w-10 bg-primary" />
              <span className="text-primary font-semibold tracking-wider uppercase text-xs md:text-sm">
                Más Vendidos
              </span>
              <div className="h-1 w-10 bg-primary" />
            </div>
            <h2 className="font-bebas text-4xl md:text-5xl lg:text-6xl text-white mb-3 tracking-tight">
              PRODUCTOS <span className="text-primary">DESTACADOS</span>
            </h2>
            <p className="text-base md:text-lg text-gray-300 max-w-2xl mx-auto">
              Los favoritos de nuestra comunidad. Calidad premium para resultados extraordinarios.
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <p className="text-gray-300 text-lg">Cargando productos destacados...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <AlertCircle className="h-10 w-10 text-red-500" />
              <p className="text-red-400 text-lg">{error}</p>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg mb-4">
                No hay productos destacados en este momento.
              </p>
            </div>
          ) : (
            <>
              {/* Carrusel 3D */}
              <div className="relative max-w-7xl mx-auto mb-12 md:mb-16">
                <div className="relative h-[450px] md:h-[600px] flex items-center justify-center perspective-1000">
                  {getVisibleProducts().map(({ product, offset }) => {
                    const rating = product.averageRating || 0
                    const totalReviews = product.reviewCount || 0

                    const activeOffer = product.activeOffer
                    const displayPrice = activeOffer
                      ? Number(activeOffer.currentPrice)
                      : Number(product.price)
                    const originalPrice = activeOffer
                      ? Number(activeOffer.originalPrice)
                      : null
                    const discount = activeOffer
                      ? activeOffer.discountPercentage
                      : null

                    return (
                      <div
                        key={product.id}
                        className="absolute transition-all duration-700 ease-out cursor-pointer"
                        style={{
                          transform: `
                            translateX(${offset * 360}px)
                            translateZ(${offset === 0 ? 0 : -200}px)
                            scale(${offset === 0 ? 1 : 0.75})
                            rotateY(${offset * -15}deg)
                          `,
                          opacity: offset === 0 ? 1 : 0.4,
                          zIndex: offset === 0 ? 20 : 10 - Math.abs(offset),
                          pointerEvents: offset === 0 ? "auto" : "none",
                        }}
                        onClick={() => offset === 0 && handleProductClick(product)}
                      >
                        <Card className="w-[320px] md:w-[380px] overflow-hidden border-2 border-yellow-600/30 hover:border-primary transition-all duration-300 shadow-2xl bg-black/50 backdrop-blur-sm">
                          {product.bestseller && offset === 0 && (
                            <div className="absolute top-4 right-4 z-10">
                              <div className="bg-primary text-black px-4 py-1.5 rounded-full text-[11px] font-bold shadow-lg flex items-center gap-1">
                                <Star className="w-3 h-3 fill-current" />
                                MÁS VENDIDO
                              </div>
                            </div>
                          )}

                          <div className="relative overflow-hidden bg-black/70 aspect-square">
                            <img
                              src={product.image || "/placeholder.svg"}
                              alt={product.name}
                              className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                            <div className="absolute bottom-4 left-4 space-x-2">
                              <span className="bg-primary/90 backdrop-blur-sm text-black px-3 py-1 rounded-full text-xs font-bold">
                                {product.category}
                              </span>
                              {discount && (
                                <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                                  -{discount}%
                                </span>
                              )}
                            </div>
                          </div>

                          <CardContent className="p-5 md:p-6">
                            <div className="flex items-center gap-2 mb-2">
                              <CalificacionEstrellas
                                calificacion={rating}
                                readonly
                                tamano="sm"
                                mostrarNumero
                              />
                              <span className="text-[11px] text-gray-400">
                                {totalReviews > 0
                                  ? `(${totalReviews} reseñas)`
                                  : "(0 reseñas)"}
                              </span>
                            </div>

                            <h3 className="font-bold text-lg md:text-xl mb-1.5 text-white">
                              {product.name}
                            </h3>
                            <p className="text-xs md:text-sm text-gray-300 mb-3 line-clamp-2">
                              {product.description}
                            </p>

                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-[11px] text-gray-400 block">
                                  Precio
                                </span>
                                <span className="font-bebas text-3xl md:text-4xl text-primary">
                                  ${displayPrice.toLocaleString("es-CO")}
                                </span>
                                {originalPrice && originalPrice !== displayPrice && (
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-gray-400 line-through">
                                      ${originalPrice.toLocaleString("es-CO")}
                                    </span>
                                    {typeof discount === "number" && discount > 0 && (
                                      <span className="text-[11px] font-semibold text-green-500">
                                        -{discount}%
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              <Button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleProductClick(product)
                                }}
                                size="sm"
                                className="bg-primary hover:bg-primary/90 text-black font-bold shadow-lg hover:shadow-xl transition-all duration-300 px-4"
                              >
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Comprar
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )
                  })}
                </div>

                {/* Flechas */}
                <button
                  onClick={goToPrevious}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-30 bg-primary/90 hover:bg-primary text-black p-3 rounded-full shadow-xl transition-all duration-300 hover:scale-110"
                  aria-label="Anterior"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={goToNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-30 bg-primary/90 hover:bg-primary text-black p-3 rounded-full shadow-xl transition-all duration-300 hover:scale-110"
                  aria-label="Siguiente"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Puntos del carrusel */}
              <div className="flex justify-center gap-3 mb-10 md:mb-12">
                {featuredProducts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`transition-all duration-300 rounded-full ${
                      index === currentIndex
                        ? "w-10 h-2.5 bg-primary"
                        : "w-2.5 h-2.5 bg-yellow-600/30 hover:bg-yellow-600/50"
                    }`}
                    aria-label={`Ir al producto ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Botón ver tienda completa */}
          <div className="text-center">
            <Link href="/tienda">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-black font-bold text-base md:text-lg px-7 md:px-8 py-5 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                Ver Toda la Tienda
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <ProductQuickView
        product={selectedProduct}
        open={showQuickView}
        onOpenChange={setShowQuickView}
      />
    </>
  )
}
