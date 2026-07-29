"use client"

import { useState, useEffect } from "react"
import { Bell, Check, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { notificationsApi, fetcher } from "@/lib/api-client"
import useSWR, { mutate } from "swr"
import { useAuth } from "@/contexts/contexto-autenticacion"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"

export function Notificaciones() {
  const { isAuthenticated } = useAuth()
  const { data: notifications = [], isLoading: loading } = useSWR(
    isAuthenticated ? "/api/notifications" : null,
    fetcher,
    { refreshInterval: 60000 }
  )
  
  const [open, setOpen] = useState(false)

  const unreadCount = notifications.filter((n: any) => !n.read).length

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsApi.markAsRead(id)
      mutate("/api/notifications")
    } catch (error) {
      console.error("Error al marcar como leída:", error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead()
      mutate("/api/notifications")
    } catch (error) {
      console.error("Error al marcar todas como leídas:", error)
    }
  }

  if (!isAuthenticated) return null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative border-primary text-primary hover:bg-primary hover:text-black bg-transparent h-8 w-8"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 bg-black/95 border-yellow-600/30 text-white" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-yellow-600/30">
          <h4 className="font-semibold text-primary">Notificaciones</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="text-xs text-gray-400 hover:text-white h-auto p-0"
            >
              Marcar todas leídas
            </Button>
          )}
        </div>
        
        <ScrollArea className="h-72">
          {loading && notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-400">
              Cargando notificaciones...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-400">
              No tienes notificaciones
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-yellow-600/10 flex items-start gap-3 transition-colors hover:bg-white/5 cursor-pointer ${
                    !notification.read ? "bg-primary/5" : ""
                  }`}
                  onClick={() => {
                    if (!notification.read) handleMarkAsRead(notification.id)
                  }}
                >
                  <div
                    className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      !notification.read ? "bg-primary" : "bg-transparent"
                    }`}
                  />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-400 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                        locale: es,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
