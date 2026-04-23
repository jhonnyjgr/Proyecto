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
import { ShieldCheck, Loader2, KeyRound } from 'lucide-react'

const EDIT_KEY = '2700'

interface EditConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  pageName: string
}

export function EditConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  pageName,
}: EditConfirmDialogProps) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    if (key !== EDIT_KEY) {
      setError('Clave incorrecta. Se requiere la clave de administrador para editar.')
      return
    }

    setLoading(true)
    try {
      await onConfirm()
      setKey('')
      setError('')
      onOpenChange(false)
    } catch {
      setError('Error al verificar. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      setKey('')
      setError('')
    }
    onOpenChange(isOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <ShieldCheck className="h-4 w-4 text-primary" />
            </div>
            Editar Página
          </DialogTitle>
          <DialogDescription>
            Para modificar los datos de &quot;{pageName}&quot; necesitas ingresar la clave de administrador.
            Sin la clave correcta, no se puede actualizar ninguna página.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
            <div className="flex items-start gap-3">
              <KeyRound className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-primary">Protección de edición</p>
                <p className="text-xs text-muted-foreground">
                  Las modificaciones están protegidas. Ingresa la clave de administrador
                  para autorizar los cambios en esta página.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="editKey">Clave de administrador</Label>
            <Input
              id="editKey"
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
              autoFocus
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
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!key || loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Verificando...
              </>
            ) : (
              'Continuar'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
