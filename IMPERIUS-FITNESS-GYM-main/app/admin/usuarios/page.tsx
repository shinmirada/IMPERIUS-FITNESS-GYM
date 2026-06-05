"use client"

import { useEffect, useState } from "react"
import { adminUsersApi } from "@/lib/api-client"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Trash2, Shield, User } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

export default function AdminUsuarios() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const data = await adminUsersApi.getAll()
      setUsers(data)
    } catch (error) {
      console.error("Error al cargar usuarios:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los usuarios.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este usuario?")) return
    try {
      await adminUsersApi.delete(id)
      setUsers(users.filter(u => u.id !== id))
      toast({ title: "Usuario eliminado", description: "El usuario ha sido borrado correctamente." })
    } catch (error) {
      toast({ title: "Error", description: "No se pudo eliminar el usuario.", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bebas text-primary tracking-wider">Gestión de Usuarios</h1>
      </div>

      <div className="bg-black/50 border border-yellow-600/30 rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-primary/10">
            <TableRow className="border-yellow-600/30">
              <TableHead className="text-primary font-semibold">ID</TableHead>
              <TableHead className="text-primary font-semibold">Nombre</TableHead>
              <TableHead className="text-primary font-semibold">Email</TableHead>
              <TableHead className="text-primary font-semibold">Documento</TableHead>
              <TableHead className="text-primary font-semibold">Rol</TableHead>
              <TableHead className="text-primary font-semibold text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-400">
                  Cargando usuarios...
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-400">
                  No hay usuarios registrados.
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id} className="border-yellow-600/10 hover:bg-white/5">
                  <TableCell>{u.id}</TableCell>
                  <TableCell className="font-medium">{u.name} {u.lastName}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.documentType} - {u.documentNumber}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                      u.role === "ADMIN" ? "bg-primary/20 text-primary" : "bg-gray-800 text-gray-300"
                    }`}>
                      {u.role === "ADMIN" ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      {u.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                      onClick={() => handleDelete(u.id)}
                      disabled={u.role === "ADMIN"} // No permitir borrar admins aquí fácilmente
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
