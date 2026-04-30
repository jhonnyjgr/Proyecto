'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2, Star, StarOff, X } from 'lucide-react'
import { usePageStore } from '@/stores/page-store'
import { DeleteConfirmDialog } from './delete-confirm-dialog'
import { toast } from 'sonner'

export function BulkActions() {
  const selectedIds = usePageStore((s) => s.selectedIds)
  const pages = usePageStore((s) => s.pages)
  const deleteMultiple = usePageStore((s) => s.deleteMultiple)
  const toggleFavorite = usePageStore((s) => s.toggleFavorite)
  const deselectAll = usePageStore((s) => s.deselectAll)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  if (selectedIds.length === 0) return null

  const selectedSet = new Set(selectedIds)
  const selectedPages = pages.filter((p) => selectedSet.has(p.id))
  const allFavorites = selectedPages.every((p) => p.favorite)

  const handleBulkDelete = () => {
    deleteMultiple(selectedIds)
    toast.success(`${selectedIds.length} páginas eliminadas`)
  }

  const handleBulkFavorite = () => {
    const shouldFavorite = !allFavorites
    for (const page of selectedPages) {
      if (page.favorite !== shouldFavorite) {
        toggleFavorite(page.id)
      }
    }
    toast.success(shouldFavorite ? 'Páginas añadidas a favoritos' : 'Páginas eliminadas de favoritos')
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border bg-primary/5 p-2 backdrop-blur-sm">
      <span className="text-xs font-medium text-muted-foreground px-2">
        {selectedIds.length} seleccionada(s)
      </span>
      <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={handleBulkFavorite}>
        {allFavorites ? (
          <><StarOff className="h-3.5 w-3.5" /> Quitar favorito</>
        ) : (
          <><Star className="h-3.5 w-3.5" /> Añadir favorito</>
        )}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 gap-1 text-xs text-destructive hover:text-destructive"
        onClick={() => setShowDeleteDialog(true)}
      >
        <Trash2 className="h-3.5 w-3.5" /> Eliminar
      </Button>
      <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={deselectAll}>
        <X className="h-3.5 w-3.5" /> Deseleccionar
      </Button>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleBulkDelete}
        itemCount={selectedIds.length}
      />
    </div>
  )
}
