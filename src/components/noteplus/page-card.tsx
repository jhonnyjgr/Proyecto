'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Star,
  Copy,
  Trash2,
  Edit3,
  ExternalLink,
  GripVertical,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { type PageItem, getCategoryColor } from '@/stores/page-store'
import { usePageStore } from '@/stores/page-store'
import { DeleteConfirmDialog } from './delete-confirm-dialog'
import { EditConfirmDialog } from './edit-confirm-dialog'
import { toast } from 'sonner'

interface PageCardProps {
  page: PageItem
  onEdit: (page: PageItem) => void
  isDragOverlay?: boolean
}

export function PageCard({ page, onEdit, isDragOverlay }: PageCardProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [favoriting, setFavoriting] = useState(false)
  const toggleFavorite = usePageStore((s) => s.toggleFavorite)
  const deletePage = usePageStore((s) => s.deletePage)
  const toggleSelect = usePageStore((s) => s.toggleSelect)
  const isSelected = usePageStore((s) => s.selectedIds.includes(page.id))

  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(page.url)}&sz=32`

  const handleCopyLink = () => {
    navigator.clipboard.writeText(page.url).then(() => {
      toast.success('Enlace copiado al portapapeles')
    }).catch(() => {
      toast.error('Error al copiar el enlace')
    })
  }

  const handleDelete = async () => {
    await deletePage(page.id)
    toast.success('Página eliminada')
  }

  const handleEditConfirmed = () => {
    onEdit(page)
  }

  const handleFavorite = async () => {
    setFavoriting(true)
    try {
      await toggleFavorite(page.id)
      toast.success(page.favorite ? 'Eliminado de favoritos' : 'Añadido a favoritos')
    } catch {
      toast.error('Error al cambiar favorito')
    } finally {
      setFavoriting(false)
    }
  }

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className={`group relative flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:shadow-md ${
          isSelected ? 'ring-2 ring-primary/50' : ''
        } ${isDragOverlay ? 'shadow-xl rotate-2' : ''}`}
      >
        {/* Drag handle */}
        {!isDragOverlay && (
          <div className="cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground transition-colors hidden sm:block">
            <GripVertical className="h-4 w-4" />
          </div>
        )}

        <Checkbox
          checked={isSelected}
          onCheckedChange={() => toggleSelect(page.id)}
          className="shrink-0"
        />

        <img
          src={faviconUrl}
          alt=""
          className="h-6 w-6 shrink-0 rounded"
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = 'none'
          }}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <button
              onClick={() => setShowDetails(true)}
              className="truncate font-medium text-sm hover:text-primary transition-colors text-left max-w-full"
            >
              {page.name}
            </button>
            {page.category && (
              <Badge
                variant="secondary"
                className="shrink-0 text-[10px] px-1.5 py-0 text-white max-w-[120px] truncate"
                style={{ backgroundColor: getCategoryColor(page.category) }}
              >
                <span className="truncate">{page.category}</span>
              </Badge>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">{page.description}</p>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleFavorite} disabled={favoriting}>
            {favoriting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Star className={`h-4 w-4 ${page.favorite ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
            )}
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowEditDialog(true)}>
            <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 hidden sm:flex" onClick={handleCopyLink}>
            <Copy className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </motion.div>

      {/* Edit Confirmation Dialog with Key */}
      <EditConfirmDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onConfirm={handleEditConfirmed}
        pageName={page.name}
      />

      {/* Delete Confirmation Dialog with Key */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
      />

      {/* Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <img
                src={faviconUrl}
                alt=""
                className="h-8 w-8 rounded"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).style.display = 'none'
                }}
              />
              {page.name}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            {page.category && (
              <div>
                <span className="text-sm font-medium text-muted-foreground">Categoría: </span>
                <Badge className="text-white" style={{ backgroundColor: getCategoryColor(page.category) }}>
                  {page.category}
                </Badge>
              </div>
            )}
            <div>
              <span className="text-sm font-medium text-muted-foreground">Descripción</span>
              <p className="mt-1 text-sm">{page.description}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-muted-foreground">URL</span>
              <a
                href={page.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex items-center gap-1 text-sm text-primary hover:underline break-all"
              >
                {page.url}
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
            <div>
              <span className="text-sm font-medium text-muted-foreground">Creada</span>
              <p className="mt-1 text-sm">
                {new Date(page.createdAt).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Cerrar
            </Button>
            <Button onClick={handleCopyLink}>
              <Copy className="h-4 w-4 mr-1" /> Copiar Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
