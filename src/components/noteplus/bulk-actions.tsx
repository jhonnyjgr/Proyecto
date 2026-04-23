'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2, Star, StarOff, X, Loader2 } from 'lucide-react'
import { usePageStore } from '@/stores/page-store'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'

export function BulkActions() {
  const selectedIds = usePageStore((s) => s.selectedIds)
  const pages = usePageStore((s) => s.pages)
  const deleteMultiple = usePageStore((s) => s.deleteMultiple)
  const toggleFavorite = usePageStore((s) => s.toggleFavorite)
  const deselectAll = usePageStore((s) => s.deselectAll)
  const [loading, setLoading] = useState(false)

  if (selectedIds.length === 0) return null

  const selectedSet = new Set(selectedIds)
  const selectedPages = pages.filter((p) => selectedSet.has(p.id))
  const allFavorites = selectedPages.every((p) => p.favorite)

  const handleBulkDelete = async () => {
    setLoading(true)
    try {
      await deleteMultiple(selectedIds)
      toast.success(`${selectedIds.length} páginas eliminadas`)
    } catch {
      toast.error('Error al eliminar páginas')
    } finally {
      setLoading(false)
    }
  }

  const handleBulkFavorite = async () => {
    setLoading(true)
    try {
      const shouldFavorite = !allFavorites
      for (const page of selectedPages) {
        if (page.favorite !== shouldFavorite) {
          await toggleFavorite(page.id)
        }
      }
      toast.success(shouldFavorite ? 'Páginas añadidas a favoritos' : 'Páginas eliminadas de favoritos')
    } catch {
      toast.error('Error al cambiar favoritos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border bg-primary/5 p-2 backdrop-blur-sm">
      <span className="text-xs font-medium text-muted-foreground px-2">
        {selectedIds.length} seleccionada(s)
      </span>
      <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={handleBulkFavorite} disabled={loading}>
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : allFavorites ? (
          <><StarOff className="h-3.5 w-3.5" /> Quitar favorito</>
        ) : (
          <><Star className="h-3.5 w-3.5" /> Añadir favorito</>
        )}
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-destructive hover:text-destructive" disabled={loading}>
            <Trash2 className="h-3.5 w-3.5" /> Eliminar
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar {selectedIds.length} páginas?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminarán {selectedIds.length} páginas permanentemente del servidor.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={deselectAll}>
        <X className="h-3.5 w-3.5" /> Deseleccionar
      </Button>
    </div>
  )
}
