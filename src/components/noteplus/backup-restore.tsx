'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Save, Upload, Loader2 } from 'lucide-react'
import { usePageStore } from '@/stores/page-store'
import { toast } from 'sonner'

interface BackupPage {
  name: string
  description: string
  url: string
  category?: string
  favorite?: boolean
}

export function BackupRestore() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [creatingBackup, setCreatingBackup] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const pages = usePageStore((s) => s.pages)
  const selectedIds = usePageStore((s) => s.selectedIds)
  const restoreFromBackup = usePageStore((s) => s.restoreFromBackup)

  const createBackup = async () => {
    setCreatingBackup(true)
    try {
      const selectedPages =
        selectedIds.length > 0
          ? pages.filter((p) => selectedIds.includes(p.id))
          : pages

      if (selectedPages.length === 0) {
        toast.error('No hay páginas para hacer backup')
        return
      }

      const backupData: BackupPage[] = selectedPages.map((p) => ({
        name: p.name,
        description: p.description,
        url: p.url,
        category: p.category,
        favorite: p.favorite,
      }))

      const blob = new Blob([JSON.stringify(backupData, null, 2)], {
        type: 'application/json',
      })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `noteplus_backup_${Date.now()}.json`
      link.click()
      URL.revokeObjectURL(link.href)

      toast.success(`Backup creado con ${selectedPages.length} páginas`)
    } catch {
      toast.error('Error al crear backup')
    } finally {
      setCreatingBackup(false)
    }
  }

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setRestoring(true)
    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        if (!Array.isArray(data)) {
          toast.error('El archivo de backup no tiene el formato correcto')
          return
        }

        const validPages = data.filter(
          (item: unknown): item is BackupPage =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as BackupPage).name === 'string' &&
            typeof (item as BackupPage).url === 'string'
        )

        if (validPages.length === 0) {
          toast.error('No se encontraron páginas válidas en el archivo')
          return
        }

        const restored = restoreFromBackup(validPages)
        toast.success(`${restored} páginas restauradas del backup`)
      } catch {
        toast.error('Error al leer el archivo de backup')
      } finally {
        setRestoring(false)
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <>
      <Button onClick={createBackup} variant="outline" size="sm" className="gap-1.5" disabled={creatingBackup}>
        {creatingBackup ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Crear Backup
      </Button>
      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="outline"
        size="sm"
        className="gap-1.5"
        disabled={restoring}
      >
        {restoring ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        Restaurar Backup
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleRestore}
        className="hidden"
      />
    </>
  )
}
