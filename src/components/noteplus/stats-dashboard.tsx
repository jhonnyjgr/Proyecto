'use client'

import { usePageStore, getCategoryColor } from '@/stores/page-store'
import { Bookmark, Star, Tag, Clock, Database, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useMemo } from 'react'

export function StatsDashboard() {
  const pages = usePageStore((s) => s.pages)
  const resetToDefaults = usePageStore((s) => s.resetToDefaults)

  const stats = useMemo(() => {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    return {
      total: pages.length,
      favorites: pages.filter((p) => p.favorite).length,
      categories: new Set(pages.map((p) => p.category).filter(Boolean)).size,
      recent: pages.filter((p) => new Date(p.createdAt).getTime() > oneWeekAgo).length,
    }
  }, [pages])

  const categoryStats = useMemo(() => {
    const cats = new Set(pages.map((p) => p.category).filter(Boolean))
    return Array.from(cats).sort().map((cat) => ({
      name: cat,
      count: pages.filter((p) => p.category === cat).length,
      color: getCategoryColor(cat),
    }))
  }, [pages])

  const statCards = [
    { label: 'Total Páginas', value: stats.total, icon: Bookmark, color: 'text-blue-500' },
    { label: 'Favoritos', value: stats.favorites, icon: Star, color: 'text-yellow-500' },
    { label: 'Categorías', value: stats.categories, icon: Tag, color: 'text-green-500' },
    { label: 'Recientes', value: stats.recent, icon: Clock, color: 'text-purple-500' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2">
          <Database className="h-4 w-4 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground">
            Los datos están almacenados localmente en tu navegador. Usa Backup para respaldar.
          </p>
        </div>
        <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={resetToDefaults}>
          <RotateCcw className="h-3.5 w-3.5" /> Restaurar por defecto
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center rounded-xl border bg-card/50 p-4 backdrop-blur-sm">
            <stat.icon className={`h-5 w-5 ${stat.color}`} />
            <span className="mt-1 text-2xl font-bold">{stat.value}</span>
            <span className="text-xs text-muted-foreground">{stat.label}</span>
          </div>
        ))}
      </div>

      {categoryStats.length > 0 && (
        <div className="rounded-xl border bg-card/50 p-4 backdrop-blur-sm">
          <h4 className="mb-3 text-sm font-semibold">Distribución por Categoría</h4>
          <div className="flex flex-wrap gap-2">
            {categoryStats.map((cat) => (
              <div
                key={cat.name}
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs"
                style={{ backgroundColor: cat.color + '20' }}
              >
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                <span className="font-medium">{cat.name}</span>
                <span className="text-muted-foreground">({cat.count})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
