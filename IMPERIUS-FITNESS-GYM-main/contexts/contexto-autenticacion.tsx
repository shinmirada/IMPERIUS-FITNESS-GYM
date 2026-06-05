"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { authApi, usersApi, tokenStorage } from "@/lib/api-client"

interface User {
  id: string
  name: string
  lastName: string
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (
    name: string,
    lastName: string,
    documentType: string,
    documentNumber: string,
    email: string,
    password: string,
    securityQuestion?: string,
    securityAnswer?: string
  ) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  pendingAction: (() => void) | null
  setPendingAction: (action: (() => void) | null) => void
  refreshUser: () => Promise<void>
  forceRefreshUser: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)

  // Cargar sesión al iniciar — validar token contra el servidor
  useEffect(() => {
    const validateSession = async () => {
      const saved = localStorage.getItem("imperius_current_user")
      const token = tokenStorage.getAccess()

      if (!saved || !token) {
        setUser(null)
        return
      }

      try {
        // Verificar que el token sigue siendo válido consultando al backend
        const serverUser = await usersApi.getProfile()
        const userSession: User = {
          id: String(serverUser.id),
          name: serverUser.name,
          lastName: serverUser.lastName,
          email: serverUser.email,
          role: serverUser.role,
        }
        setUser(userSession)
        localStorage.setItem("imperius_current_user", JSON.stringify(userSession))
      } catch {
        // Token inválido o expirado — limpiar sesión
        setUser(null)
        tokenStorage.clear()
        localStorage.removeItem("imperius_current_user")
      }
    }

    validateSession()

    // Escuchar expiración de sesión (del api-client.ts)
    const onExpired = () => {
      setUser(null)
      tokenStorage.clear()
      localStorage.removeItem("imperius_current_user")
    }
    window.addEventListener("session-expired", onExpired)
    return () => window.removeEventListener("session-expired", onExpired)
  }, [])

  const login = async (email: string, password: string) => {
    const data = await authApi.login(email, password)
    tokenStorage.setTokens(data.accessToken, data.refreshToken)
    const userSession: User = {
      id: String(data.user.id),
      name: data.user.name,
      lastName: data.user.lastName,
      email: data.user.email,
      role: data.user.role,
    }
    setUser(userSession)
    localStorage.setItem("imperius_current_user", JSON.stringify(userSession))
  }

  const register = async (
    name: string,
    lastName: string,
    documentType: string,
    documentNumber: string,
    email: string,
    password: string,
    securityQuestion?: string,
    securityAnswer?: string
  ) => {
    const data = await authApi.register({
      name, lastName, documentType, documentNumber,
      email, password, securityQuestion, securityAnswer,
    })
    tokenStorage.setTokens(data.accessToken, data.refreshToken)
    const userSession: User = {
      id: String(data.user.id),
      name: data.user.name,
      lastName: data.user.lastName,
      email: data.user.email,
      role: data.user.role,
    }
    setUser(userSession)
    localStorage.setItem("imperius_current_user", JSON.stringify(userSession))
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch { /* ignorar si falla */ }
    setUser(null)
    tokenStorage.clear()
    localStorage.removeItem("imperius_current_user")
  }

  const refreshUser = async () => {
    const saved = localStorage.getItem("imperius_current_user")
    if (saved) setUser(JSON.parse(saved))
  }

  const forceRefreshUser = () => {
    const saved = localStorage.getItem("imperius_current_user")
    if (saved) setUser(JSON.parse(saved))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        pendingAction,
        setPendingAction,
        refreshUser,
        forceRefreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider")
  return context
}