'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ShieldAlert, Loader2, KeyRound } from 'lucide-react'

const DELETE_KEY = '2700'

interface DeleteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  title?: string
  description?: string
  itemCount?: number
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  itemCount = 1,
}: DeleteConfirmDialogProps) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const handleConfirm = async () => {
    if (key !== DELETE_KEY) {
      setError('Clave incorrecta. Se requiere la clave de administrador para eliminar.')
      return
    }

    setDeleting(true)
    try {
      await onConfirm()
      setKey('')
      setError('')
      onOpenChange(false)
    } catch {
      setError('Error al eliminar. Intenta de nuevo.')
    } finally {
      setDeleting(false)
    }
  }

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      setKey('')
      setError('')
    }
    onOpenChange(isOpen)
  }

  const defaultTitle = itemCount > 1
    ? `¿Eliminar ${itemCount} páginas?`
    : '¿Eliminar esta página?'

  const defaultDescription = itemCount > 1
    ? `Esta acción eliminará ${itemCount} páginas permanentemente del servidor. Se requiere la clave de administrador para confirmar.`
    : 'Esta acción eliminará la página permanentemente del servidor. Se requiere la clave de administrador para confirmar.'

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-4 w-4 text-destructive" />
            </div>
            {title || defaultTitle}
          </DialogTitle>
          <DialogDescription>
            {description || defaultDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
            <div className="flex items-start gap-3">
              <KeyRound className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-destructive">Protección activada</p>
                <p className="text-xs text-muted-foreground">
                  Ingresa la clave de administrador para autorizar la eliminación.
                  Sin la clave correcta, no se puede borrar ninguna página.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="deleteKey">Clave de administrador</Label>
            <Input
              id="deleteKey"
              type="password"
              value={key}
              onChange={(e) => {
                setKey(e.target.value)
                setError('')
              }}
              placeholder="Ingresa la clave..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleConfirm()
              }}
              className={error ? 'border-destructive' : ''}
            />
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={deleting}
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={!key || deleting}
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Eliminando...
              </>
            ) : (
              'Eliminar'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
