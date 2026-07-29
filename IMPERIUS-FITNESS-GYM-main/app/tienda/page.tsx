"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ShoppingCart, Filter, ChevronDown, Loader2, AlertCircle } from "lucide-react"
import { Header } from "@/components/encabezado"
import { Footer } from "@/components/pie-pagina"
import { ProductQuickView } from "@/components/vista-rapida-producto"
import { CalificacionEstrellas } from "@/components/calificacion-estrellas"
import { productsApi } from "@/lib/api-client"

// Categorías principales
const mainCategories = [
  { value: "todos", label: "Todos los Productos" },
  { value: "Suplementos", label: "Suplementos" },
  { value: "Ropa", label: "Ropa Deportiva" },
  { value: "Accesorios", label: "Accesorios" },
]

const supplementSubcategories = [
  { value: "todos", label: "Todos los Suplementos" },
  { value: "proteina-limpia", label: "Proteína Limpia" },
  { value: "proteina-volumen", label: "Proteína de Volumen" },
  { value: "creatina-monohidratada", label: "Creatina Monohidratada" },
  { value: "creatina-hcl", label: "Creatina HCL" },
  { value: "pre-entreno", label: "Pre Entreno" },
  { value: "aminoacidos", label: "Aminoácidos" },
]

const clothingSubcategories = [
  { value: "todos", label: "Toda la Ropa" },
  { value: "ropa-hombre", label: "Ropa de Hombre" },
  { value: "ropa-mujer", label: "Ropa de Mujer" },
]

const accessorySubcategories = [
  { value: "todos", label: "Todos los Accesorios" },
  { value: "guantes-proteccion", label: "Guantes y Protección" },
  { value: "suplementacion", label: "Suplementación" },
  { value: "levantamiento-pesas", label: "Levantamiento de Pesas" },
  { value: "accesorios-entrenamiento", label: "Accesorios de Entrenamiento" },
]

export default function TiendaPage() {
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedCategory, setSelectedCategory] = useState("todos")
  const [selectedSubcategory, setSelectedSubcategory] = useState("todos")
  const [showSubcategoryFilter, setShowSubcategoryFilter] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [showQuickView, setShowQuickView] = useState(false)

  const loadProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await productsApi.getAll()
      setAllProducts(data || [])
    } catch (e: any) {
      setError(e.message || "Error al cargar productos")
    } finally {
      setLoading(false)
    }
  }

  // Cargar productos desde la API al montar
  useEffect(() => {
    loadProducts()
  }, [])

  // Filtrado de productos
  const filteredProducts = allProducts.filter((product) => {
    if (selectedCategory === "todos") return true
    if (selectedCategory !== product.category) return false
    if (selectedSubcategory === "todos") return true
    return product.subcategory === selectedSubcategory
  })

  const handleProductClick = (product: any) => {
    setSelectedProduct(product)
    setShowQuickView(true)
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setSelectedSubcategory("todos")
    setShowSubcategoryFilter(false)
  }

  const getCategoryLabel = () => {
    if (selectedCategory === "todos") return "Todos los Productos"
    if (selectedCategory === "Accesorios") {
      if (selectedSubcategory === "todos") return "Todos los Accesorios"
      return accessorySubcategories.find((s) => s.value === selectedSubcategory)?.label
    }
    if (selectedCategory === "Suplementos") {
      if (selectedSubcategory === "todos") return "Todos los Suplementos"
      return supplementSubcategories.find((s) => s.value === selectedSubcategory)?.label
    }
    if (selectedCategory === "Ropa") {
      if (selectedSubcategory === "todos") return "Toda la Ropa"
      return clothingSubcategories.find((s) => s.value === selectedSubcategory)?.label
    }
    return mainCategories.find((c) => c.value === selectedCategory)?.label
  }

  const getSubcategories = () => {
    if (selectedCategory === "Suplementos") return supplementSubcategories
    if (selectedCategory === "Ropa") return clothingSubcategories
    if (selectedCategory === "Accesorios") return accessorySubcategories
    return []
  }

  const showSubcategories =
    selectedCategory === "Suplementos" ||
    selectedCategory === "Ropa" ||
    selectedCategory === "Accesorios"

  return (
    <>
      <div
        className="min-h-screen relative overflow-hidden"
        style={{
          backgroundImage: "url('/fondos/textura-grunge-oscuro.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-black/45 pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.09] pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 2px, transparent 7px)",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ boxShadow: "inset 0 0 180px rgba(0,0,0,0.85)" }}
        />

        <div className="relative z-10">
          <Header />

          <main className="pt-32 pb-24">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h1 className="font-bebas text-6xl md:text-8xl text-white mb-4 tracking-tight">
                  TIENDA <span className="text-primary">IMPERIUS</span>
                </h1>
                <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                  Todo lo que necesitas para alcanzar tus objetivos
                </p>
              </div>

              {/* FILTROS */}
              <div className="flex flex-col items-center gap-6 mb-12">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <div className="flex items-center gap-2 text-gray-300">
                    <Filter className="h-5 w-5 text-primary" />
                    <span className="font-semibold">Filtrar por:</span>
                  </div>
                  {mainCategories.map((category) => (
                    <Button
                      key={category.value}
                      onClick={() => handleCategoryChange(category.value)}
                      variant={selectedCategory === category.value ? "default" : "outline"}
                      className={
                        selectedCategory === category.value
                          ? "bg-primary text-black hover:bg-primary/90"
                          : "border-yellow-600/30 text-white hover:bg-primary hover:text-black"
                      }
                    >
                      {category.label}
                    </Button>
                  ))}
                </div>

                {showSubcategories && (
                  <div className="relative">
                    <button
                      onClick={() => setShowSubcategoryFilter(!showSubcategoryFilter)}
                      className="flex items-center gap-3 bg-black/50 backdrop-blur-sm border border-yellow-600/30 text-white px-6 py-3 rounded-lg hover:border-primary transition-all duration-300"
                    >
                      <span>{getCategoryLabel()}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          showSubcategoryFilter ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showSubcategoryFilter && (
                      <div className="absolute top-full left-0 mt-2 w-64 bg-black/95 backdrop-blur-sm border border-yellow-600/30 rounded-lg shadow-2xl py-2 z-50">
                        {getSubcategories().map((subcategory) => (
                          <button
                            key={subcategory.value}
                            onClick={() => {
                              setSelectedSubcategory(subcategory.value)
                              setShowSubcategoryFilter(false)
                            }}
                            className={`w-full text-left px-4 py-3 transition-colors ${
                              selectedSubcategory === subcategory.value
                                ? "bg-primary/20 text-primary"
                                : "text-white hover:bg-primary/10 hover:text-primary"
                            }`}
                          >
                            {subcategory.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {(selectedCategory !== "todos" || selectedSubcategory !== "todos") && (
                  <div className="text-center">
                    <span className="bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-semibold">
                      Mostrando: {getCategoryLabel()}
                    </span>
                  </div>
                )}
              </div>

              {/* ESTADO DE CARGA */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                  <p className="text-gray-300 text-lg">Cargando productos...</p>
                </div>
              )}

              {/* ESTADO DE ERROR */}
              {error && !loading && (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <AlertCircle className="h-10 w-10 text-red-500" />
                  <p className="text-red-400 text-lg">{error}</p>
                  <Button
                    onClick={loadProducts}
                    className="bg-primary text-black hover:bg-primary/90"
                  >
                    Reintentar
                  </Button>
                </div>
              )}

              {/* GRID DE PRODUCTOS */}
              {!loading && !error && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {filteredProducts.map((product) => {
                    const offer = product.activeOffer
                    const displayPrice = offer
                      ? Number(offer.currentPrice)
                      : Number(product.price)
                    const originalPrice = offer ? Number(offer.originalPrice) : null
                    const discount = offer ? offer.discountPercentage : null
                    const rating = product.averageRating || 0
                    const totalReviews = product.reviewCount || 0

                    return (
                      <Card
                        key={product.id}
                        className="group overflow-hidden border-yellow-600/30 hover:border-primary transition-all duration-300 cursor-pointer bg-black/50 backdrop-blur-sm"
                        onClick={() => handleProductClick(product)}
                      >
                        <div className="relative overflow-hidden bg-black/70 aspect-square">
                          <img
                            src={product.image || "/placeholder.svg"}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-4 left-4">
                            <span className="bg-primary text-black px-3 py-1 rounded-full text-xs font-bold">
                              {product.category}
                            </span>
                          </div>

                          {product.subcategory && (
                            <div className="absolute top-4 right-4">
                              <span className="bg-yellow-600/80 text-white px-2 py-1 rounded-full text-xs font-bold capitalize">
                                {product.subcategory.replace(/-/g, " ")}
                              </span>
                            </div>
                          )}

                          {offer && (
                            <div className="absolute top-12 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                              -{discount}%
                            </div>
                          )}
                        </div>

                        <CardContent className="p-6">
                          <h3 className="font-bold text-xl mb-2 text-white">{product.name}</h3>

                          <div className="flex flex-col mb-2">
                            {originalPrice && (
                              <span className="text-sm line-through text-gray-400">
                                ${originalPrice.toLocaleString("es-CO")}
                              </span>
                            )}
                            <span className="font-bebas text-3xl text-primary">
                              ${displayPrice.toLocaleString("es-CO")}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <CalificacionEstrellas
                              calificacion={rating}
                              readonly
                              tamano="sm"
                              mostrarNumero
                            />
                            <span className="text-xs text-gray-400">
                              ({totalReviews} reseñas)
                            </span>
                          </div>
                        </CardContent>

                        <CardFooter className="p-6 pt-0">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleProductClick(product)
                            }}
                            className="w-full bg-primary text-black hover:bg-primary/90 border-none"
                          >
                            <ShoppingCart className="mr-2 h-4 w-4" />
                            Ver Detalles
                          </Button>
                        </CardFooter>
                      </Card>
                    )
                  })}
                </div>
              )}

              {!loading && !error && filteredProducts.length === 0 && allProducts.length > 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-400 text-lg mb-4">
                    No hay productos en esta categoría.
                  </p>
                  <Button
                    onClick={() => {
                      setSelectedCategory("todos")
                      setSelectedSubcategory("todos")
                    }}
                    className="bg-primary text-black hover:bg-primary/90"
                  >
                    Ver Todos los Productos
                  </Button>
                </div>
              )}
            </div>
          </main>

          <Footer />
        </div>
      </div>

      <ProductQuickView
        product={selectedProduct}
        open={showQuickView}
        onOpenChange={setShowQuickView}
      />
    </>
  )
}
