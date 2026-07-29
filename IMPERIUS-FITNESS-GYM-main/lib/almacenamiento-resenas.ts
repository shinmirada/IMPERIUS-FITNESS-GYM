// lib/almacenamiento-resenas.ts
// Ahora es una capa de compatibilidad que redirige al API REST

import { reviewsApi } from "@/lib/api-client"

export interface Resena {
  id: string
  productoId: string
  usuarioEmail: string
  usuarioNombre: string
  calificacion: number
  comentario: string
  fecha: string
  editado?: boolean
  respuestas?: RespuestaResena[]
}

export interface RespuestaResena {
  id: string
  usuarioEmail: string
  usuarioNombre: string
  comentario: string
  fecha: string
}

/* ─── Funciones async (usan la API) ──────────────────────────────── */

export async function obtenerResenasPorProductoAsync(productoId: string): Promise<Resena[]> {
  const data = await reviewsApi.getByProduct(productoId)
  return (data || []).map(mapApiReview)
}

export async function agregarResenaAsync(
  productoId: string,
  rating: number,
  comment: string
): Promise<Resena> {
  const data = await reviewsApi.create({ productId: productoId, rating, comment })
  return mapApiReview(data)
}

export async function editarResenaAsync(
  resenaId: string,
  productoId: string,
  nuevoComentario: string,
  nuevaCalificacion: number
): Promise<boolean> {
  await reviewsApi.update(Number(resenaId), {
    productId: productoId,
    rating: nuevaCalificacion,
    comment: nuevoComentario,
  })
  return true
}

export async function eliminarResenaAsync(resenaId: string): Promise<boolean> {
  await reviewsApi.delete(Number(resenaId))
  return true
}

export async function agregarRespuestaAsync(
  resenaId: string,
  comentario: string
): Promise<boolean> {
  await reviewsApi.reply(Number(resenaId), comentario)
  return true
}

/* ─── Función de calificación promedio (async, usa API) ──────────── */
export async function calcularCalificacionPromedioAsync(productoId: string): Promise<{
  promedio: number
  total: number
  distribucion: { [key: number]: number }
}> {
  const resenas = await obtenerResenasPorProductoAsync(productoId)
  if (!resenas.length) {
    return { promedio: 0, total: 0, distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } }
  }
  const suma = resenas.reduce((acc, r) => acc + r.calificacion, 0)
  const promedio = suma / resenas.length
  const distribucion = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  resenas.forEach((r) => {
    distribucion[r.calificacion as keyof typeof distribucion]++
  })
  return { promedio: parseFloat(promedio.toFixed(1)), total: resenas.length, distribucion }
}

// ── Compatibilidad (solo síncronos — devuelven vacíos) ──────────────
export function obtenerResenasPorProducto(_productoId: string): Resena[] { return [] }
export function calcularCalificacionPromedio(_productoId: string) {
  return { promedio: 0, total: 0, distribucion: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } }
}
export function agregarResena(_data: any) {}
export function editarResena(_id: string, _comentario: string, _calificacion: number) {}
export function eliminarResena(_id: string) {}
export function agregarRespuesta(_id: string, _data: any) {}


/* ─── Helpers ─────────────────────────────────────────────────────── */
function mapApiReview(r: any): Resena {
  return {
    id: String(r.id),
    productoId: r.productId,
    usuarioEmail: r.userEmail,
    usuarioNombre: r.userName,
    calificacion: r.rating,
    comentario: r.comment,
    fecha: r.createdAt,
    editado: r.edited,
    respuestas: (r.replies || []).map((rp: any) => ({
      id: String(rp.id),
      usuarioEmail: rp.userEmail,
      usuarioNombre: rp.userName,
      comentario: rp.comment,
      fecha: rp.createdAt,
    })),
  }
}
