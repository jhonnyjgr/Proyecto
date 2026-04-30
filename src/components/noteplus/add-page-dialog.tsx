'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePageStore, type PageItem } from '@/stores/page-store'
import { toast } from 'sonner'

interface AddPageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editPage?: PageItem | null
}

const PRESET_CATEGORIES = [
  'Educación', 'Desarrollo', 'Diseño', 'Google', 'Canva', 'AI',
  'Herramientas', 'Videos Tutoriales', 'Salud', 'Noticias',
  'Redes Sociales', 'Entretenimiento', 'Trabajo', 'Personal', 'Otro',
]

export function AddPageDialog({ open, onOpenChange, editPage }: AddPageDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('')
  const [customCategory, setCustomCategory] = useState('')
  const addPage = usePageStore((s) => s.addPage)
  const editPageStore = usePageStore((s) => s.editPage)
  const prevOpenRef = useRef(false)

  // Reset/populate form when dialog opens
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      if (editPage) {
        setName(editPage.name)
        setDescription(editPage.description)
        setUrl(editPage.url)
        if (PRESET_CATEGORIES.includes(editPage.category)) {
          setCategory(editPage.category)
          setCustomCategory('')
        } else if (editPage.category) {
          setCategory('custom')
          setCustomCategory(editPage.category)
        } else {
          setCategory('')
          setCustomCategory('')
        }
      } else {
        setName('')
        setDescription('')
        setUrl('')
        setCategory('')
        setCustomCategory('')
      }
    }
    prevOpenRef.current = open
  }, [open, editPage])

  const handleSubmit = () => {
    if (!name.trim() || !description.trim() || !url.trim()) return

    const finalCategory = category === 'custom' ? customCategory.trim() : category

    if (editPage) {
      editPageStore(editPage.id, {
        name: name.trim(),
        description: description.trim(),
        url: url.trim(),
        category: finalCategory,
      })
      toast.success('Página actualizada')
    } else {
      addPage({
        name: name.trim(),
        description: description.trim(),
        url: url.trim(),
        category: finalCategory,
      })
      toast.success('Página añadida')
    }
    onOpenChange(false)
  }

  const isValid = name.trim() && description.trim() && url.trim()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {editPage ? 'Editar Página' : 'Añadir Nueva Página'}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="pageName">Nombre de la página</Label>
            <Input
              id="pageName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Google"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pageDescription">Descripción</Label>
            <Input
              id="pageDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Motor de búsqueda"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pageUrl">URL</Label>
            <Input
              id="pageUrl"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.google.com"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pageCategory">Categoría</Label>
            <select
              id="pageCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Sin categoría</option>
              {PRESET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="custom">Personalizada...</option>
            </select>
          </div>
          {category === 'custom' && (
            <div className="grid gap-2">
              <Label htmlFor="customCategory">Categoría personalizada</Label>
              <Input
                id="customCategory"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Escribe la categoría"
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cerrar</Button>
          <Button onClick={handleSubmit} disabled={!isValid}>
            {editPage ? 'Actualizar' : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
