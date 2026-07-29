"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Loader2, KeyRound, Mail } from "lucide-react"
import { authApi } from "@/lib/api-client"

interface RecuperacionContrasenaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RecuperacionContrasenaDialog({ open, onOpenChange }: RecuperacionContrasenaDialogProps) {
  const [paso, setPaso] = useState<"email" | "enviado" | "cambiar">("email")
  const [email, setEmail] = useState("")
  const [nuevaContrasena, setNuevaContrasena] = useState("")
  const [confirmarContrasena, setConfirmarContrasena] = useState("")
  const [codigoVerificacion, setCodigoVerificacion] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleClose = () => {
    setPaso("email")
    setEmail("")
    setNuevaContrasena("")
    setConfirmarContrasena("")
    setCodigoVerificacion("")
    setError("")
    onOpenChange(false)
  }

  // Paso 1: Enviar código usando Spring Boot
  const handleEnviarCodigo = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      // ✅ ENVIAR CÓDIGO MEDIANTE SPRING BOOT (authApi)
      await authApi.forgotPassword(email)
      setPaso("enviado")
    } catch (err: any) {
      setError(err.message || "Error al enviar código")
    } finally {
      setIsLoading(false)
    }
  }

  // Paso 2: Verificar código y cambiar contraseña con Spring Boot
  const handleCambiarContrasena = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (nuevaContrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden")
      return
    }

    if (nuevaContrasena.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres")
      return
    }

    setIsLoading(true)

    try {
      // ✅ VALIDAR Y CAMBIAR CONTRASEÑA EN UN SOLO PASO MEDIANTE SPRING BOOT (authApi)
      await authApi.resetPassword(email, codigoVerificacion, nuevaContrasena)

      setPaso("cambiar")
      setTimeout(() => handleClose(), 2000)
    } catch (err: any) {
      setError(err.message || "Código incorrecto o error en el proceso")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-black/95 backdrop-blur-sm border border-yellow-600/30 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-bebas text-2xl text-primary tracking-wider">
            <KeyRound className="h-6 w-6" />
            RECUPERAR CONTRASEÑA
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            {paso === "email" && "Ingresa tu email para recibir un código de verificación"}
            {paso === "enviado" && "Revisa tu email e ingresa el código de verificación"}
            {paso === "cambiar" && "¡Contraseña cambiada exitosamente!"}
          </DialogDescription>
        </DialogHeader>

        {/* Paso 1: Ingresar email */}
        {paso === "email" && (
          <form onSubmit={handleEnviarCodigo} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recovery-email" className="text-gray-300">Email de tu cuenta</Label>
              <Input
                id="recovery-email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-black/60 border-yellow-600/30 text-white placeholder-gray-500 focus:border-primary"
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1 bg-transparent">
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Enviar Código
                  </>
                )}
              </Button>
            </div>
          </form>
        )}

        {/* Paso 2: Ingresar código y nueva contraseña */}
        {paso === "enviado" && (
          <form onSubmit={handleCambiarContrasena} className="space-y-4">
            <Alert className="bg-primary/10 text-primary border-yellow-600/30">
              <Mail className="h-4 w-4 text-primary" />
              <AlertDescription className="text-gray-300">
                Hemos enviado un código de verificación a <strong className="text-white">{email}</strong>
                <br />
                <span className="text-xs mt-1 block text-gray-400">
                  Revisa tu bandeja de entrada y spam
                </span>
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="codigo" className="text-gray-300">Código de Verificación</Label>
              <Input
                id="codigo"
                type="text"
                placeholder="123456"
                value={codigoVerificacion}
                onChange={(e) => setCodigoVerificacion(e.target.value)}
                maxLength={6}
                required
                className="bg-black/60 border-yellow-600/30 text-white placeholder-gray-500 focus:border-primary text-center text-lg tracking-[0.5em] font-bold"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nueva-contrasena" className="text-gray-300">Nueva Contraseña</Label>
              <Input
                id="nueva-contrasena"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={nuevaContrasena}
                onChange={(e) => setNuevaContrasena(e.target.value)}
                minLength={6}
                required
                className="bg-black/60 border-yellow-600/30 text-white placeholder-gray-500 focus:border-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmar-contrasena" className="text-gray-300">Confirmar Contraseña</Label>
              <Input
                id="confirmar-contrasena"
                type="password"
                placeholder="Repite tu contraseña"
                value={confirmarContrasena}
                onChange={(e) => setConfirmarContrasena(e.target.value)}
                minLength={6}
                required
                className="bg-black/60 border-yellow-600/30 text-white placeholder-gray-500 focus:border-primary"
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="text-center text-sm mb-2">
              <button 
                type="button" 
                onClick={handleEnviarCodigo} 
                disabled={isLoading}
                className="text-primary hover:text-primary/80 hover:underline bg-transparent border-none cursor-pointer p-0"
              >
                {isLoading ? "Reenviando..." : "¿No recibiste el código? Reenviar correo"}
              </button>
            </div>

            <div className="flex gap-2 mt-4">
              <Button type="button" variant="outline" onClick={() => setPaso("email")} className="flex-1 bg-transparent border-yellow-600/30 text-gray-300 hover:bg-white/5">
                Atrás
              </Button>
              <Button type="submit" disabled={isLoading} className="flex-1 bg-primary text-black hover:bg-primary/90 font-bold">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Cambiando...
                  </>
                ) : (
                  "Cambiar Contraseña"
                )}
              </Button>
            </div>
          </form>
        )}

        {/* Paso 3: Éxito */}
        {paso === "cambiar" && (
          <div className="space-y-4">
            <Alert className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <AlertDescription className="text-gray-300">
                Tu contraseña ha sido cambiada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.
              </AlertDescription>
            </Alert>

            <Button onClick={handleClose} className="w-full bg-primary text-black hover:bg-primary/90 font-bold">
              Cerrar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}