"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/contexto-autenticacion"
import { LayoutDashboard, Users, Package, ShoppingCart, LogOut, Loader2, Home, Tag } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Si no está cargando más y se resolvió la auth
    if (user !== undefined) {
      if (!isAuthenticated || user?.role !== "ADMIN") {
        router.push("/")
      } else {
        setIsChecking(false)
      }
    }
  }, [user, isAuthenticated, router])

  if (isChecking) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-primary">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/usuarios", label: "Usuarios", icon: Users },
    { href: "/admin/productos", label: "Productos", icon: Package },
    { href: "/admin/ventas", label: "Ventas", icon: ShoppingCart },
    { href: "/admin/ofertas", label: "Ofertas", icon: Tag },
  ]

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-black/95 border-r border-yellow-600/30 hidden md:flex flex-col">
        <div className="p-6 border-b border-yellow-600/30">
          <h2 className="text-2xl font-bebas text-primary tracking-wider">PANEL ADMIN</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary text-black font-semibold"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-yellow-600/30 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg w-full transition-colors"
          >
            <Home className="h-5 w-5" />
            Volver al Sitio
          </Link>
          <button
            onClick={() => {
              logout()
              router.push("/")
            }}
            className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg w-full transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        <header className="h-16 border-b border-yellow-600/30 flex items-center justify-between px-6 bg-black/50">
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-primary transition-colors md:hidden">
            <Home className="h-5 w-5" />
            <span className="text-sm font-medium">Volver</span>
          </Link>
          <span className="text-gray-300 font-medium ml-auto">Hola, {user?.name} (Admin)</span>
        </header>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
