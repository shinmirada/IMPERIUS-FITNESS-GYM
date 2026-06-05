"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { User, Loader2, Save } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { usersApi } from "@/lib/api-client"
import { useAuth } from "@/contexts/contexto-autenticacion"

const profileSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  documentType: z.string().min(1, "Selecciona un tipo de documento"),
  documentNumber: z.string().min(5, "El número de documento no es válido"),
})

export function DialogoPerfil() {
  const { user, refreshUser } = useAuth()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      lastName: "",
      documentType: "",
      documentNumber: "",
    },
  })

  useEffect(() => {
    if (open && user) {
      loadProfile()
    }
  }, [open, user])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const data = await usersApi.getProfile()
      form.reset({
        name: data.name || "",
        lastName: data.lastName || "",
        documentType: data.documentType || "",
        documentNumber: data.documentNumber || "",
      })
    } catch (error) {
      console.error("Error al cargar perfil:", error)
      toast({
        title: "Error",
        description: "No se pudo cargar la información del perfil",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (values: z.infer<typeof profileSchema>) => {
    try {
      setSaving(true)
      await usersApi.updateProfile(values)
      toast({
        title: "Perfil actualizado",
        description: "Tus datos se han guardado correctamente.",
      })
      if (refreshUser) {
        await refreshUser()
      }
      setOpen(false)
    } catch (error: any) {
      console.error("Error al actualizar perfil:", error)
      toast({
        title: "Error al guardar",
        description: error.message || "Verifica que el documento no esté en uso.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="text-white hover:text-primary transition-colors flex items-center gap-2 h-8 px-3">
          <User className="h-4 w-4" />
          <span className="font-medium text-sm hidden md:inline">Mi Perfil</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-black/95 border border-yellow-600/30 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bebas text-primary tracking-wider">
            Mi Perfil
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Actualiza tu información personal aquí.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Tu nombre"
                          {...field}
                          className="bg-black/50 border-yellow-600/30 text-white focus:border-primary"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apellido</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Tu apellido"
                          {...field}
                          className="bg-black/50 border-yellow-600/30 text-white focus:border-primary"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="documentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo Doc.</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-black/50 border-yellow-600/30 text-white focus:border-primary">
                            <SelectValue placeholder="Tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-yellow-600/30 text-white">
                          <SelectItem value="CC">Cédula</SelectItem>
                          <SelectItem value="TI">T. Identidad</SelectItem>
                          <SelectItem value="CE">C. Extranjería</SelectItem>
                          <SelectItem value="PASAPORTE">Pasaporte</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="documentNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>N° Documento</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Número"
                          {...field}
                          className="bg-black/50 border-yellow-600/30 text-white focus:border-primary"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-2 mt-4 pt-4 border-t border-yellow-600/20">
                <p className="text-sm text-gray-400">
                  <span className="font-semibold text-gray-300">Email:</span> {user.email}
                </p>
                <p className="text-sm text-gray-400">
                  <span className="font-semibold text-gray-300">Rol:</span> {user.role === "ADMIN" ? "Administrador" : "Usuario"}
                </p>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-primary text-black hover:bg-primary/90 font-bold"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Guardar Cambios
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
