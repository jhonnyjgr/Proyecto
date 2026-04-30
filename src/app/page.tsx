'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  LayoutDashboard,
  BookMarked,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/noteplus/theme-toggle'
import { AddPageDialog } from '@/components/noteplus/add-page-dialog'
import { SearchBar, type SearchBarHandle } from '@/components/noteplus/search-bar'
import { PageList } from '@/components/noteplus/page-list'
import { StatsDashboard } from '@/components/noteplus/stats-dashboard'
import { ExportOptions } from '@/components/noteplus/export-options'
import { BackupRestore } from '@/components/noteplus/backup-restore'
import { BulkActions } from '@/components/noteplus/bulk-actions'
import { usePageStore, type PageItem, getCategoryColor } from '@/stores/page-store'

export default function Home() {
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingPage, setEditingPage] = useState<PageItem | null>(null)
  const [showStats, setShowStats] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const searchBarRef = useRef<SearchBarHandle>(null)

  const pages = usePageStore((s) => s.pages)
  const isLoading = usePageStore((s) => s.isLoading)
  const fetchPages = usePageStore((s) => s.fetchPages)
  const getFilteredPages = usePageStore((s) => s.getFilteredPages)
  const getFavoritePages = usePageStore((s) => s.getFavoritePages)
  const getSortedPages = usePageStore((s) => s.getSortedPages)
  const getCategories = usePageStore((s) => s.getCategories)
  const favoritesVisible = usePageStore((s) => s.favoritesVisible)
  const allPagesVisible = usePageStore((s) => s.allPagesVisible)
  const toggleFavoritesVisible = usePageStore((s) => s.toggleFavoritesVisible)
  const toggleAllPagesVisible = usePageStore((s) => s.toggleAllPagesVisible)
  const setActiveCategoryStore = usePageStore((s) => s.setActiveCategory)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true) }, [])

  // Fetch pages from server on mount
  useEffect(() => {
    fetchPages()
  }, [fetchPages])

  // Auto-refresh data every 30 seconds to stay in sync
  useEffect(() => {
    const interval = setInterval(() => {
      fetchPages()
    }, 30000)
    return () => clearInterval(interval)
  }, [fetchPages])

  const filteredPages = getFilteredPages()
  const favoritePages = getFavoritePages()
  const sortedFiltered = getSortedPages(filteredPages)
  const sortedFavorites = getSortedPages(favoritePages)
  const categories = getCategories()

  const handleEdit = (page: PageItem) => {
    setEditingPage(page)
    setAddDialogOpen(true)
  }

  const handleAddNew = () => {
    setEditingPage(null)
    setAddDialogOpen(true)
  }

  const handleCategoryClick = (category: string | null) => {
    const newCategory = activeCategory === category ? null : category
    setActiveCategory(newCategory)
    setActiveCategoryStore(newCategory)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault()
        handleAddNew()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault()
        searchBarRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [activeCategory])

  // Loading state while client hydrates
  if (!mounted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted-foreground">Cargando NotePlus V.2 PRO...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BookMarked className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight">NotePlus V.2 PRO</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">
                  Organiza y guarda fácilmente tus páginas web favoritas
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 mr-2">
                <SocialButton href="https://wa.me/18498568535" label="WhatsApp" icon="💬" />
                <SocialButton href="https://www.tiktok.com/@curiosidadesdlamente" label="TikTok" icon="🎵" />
                <SocialButton href="https://www.instagram.com/jhonnysolutions" label="Instagram" icon="📷" />
                <SocialButton href="https://donanos.netlify.app/" label="PayPal" icon="💜" />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => fetchPages()}
                title="Sincronizar datos"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setShowStats(!showStats)}
              >
                <LayoutDashboard className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Online Storage Banner */}
      <div className="bg-primary/5 border-b">
        <div className="mx-auto max-w-4xl px-4 py-2 text-center">
          <p className="text-xs text-muted-foreground">
            💾 Los datos se guardan en el servidor y son visibles para todos los visitantes. Nunca se pierden.
          </p>
        </div>
      </div>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Button onClick={handleAddNew} className="gap-2 w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Añadir Página
          </Button>
          <div className="text-xs text-muted-foreground hidden sm:block">
            <kbd className="rounded border bg-muted px-1 py-0.5 text-[10px]">Ctrl+N</kbd> Nueva
          </div>
        </div>

        <SearchBar ref={searchBarRef} />

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleCategoryClick(null)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                activeCategory === null
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeCategory === cat ? 'text-white' : 'hover:opacity-80'
                }`}
                style={
                  activeCategory === cat
                    ? { backgroundColor: getCategoryColor(cat) }
                    : { backgroundColor: getCategoryColor(cat) + '20', color: getCategoryColor(cat) }
                }
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <StatsDashboard />
            </motion.div>
          )}
        </AnimatePresence>

        <BulkActions />

        {/* Loading state */}
        {isLoading && pages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">Cargando páginas del servidor...</p>
          </div>
        ) : (
          <>
            {favoritePages.length > 0 && (
              <PageList
                pages={sortedFavorites}
                onEdit={handleEdit}
                title="⭐ Tus Favoritos"
                visible={favoritesVisible}
                onToggleVisible={toggleFavoritesVisible}
              />
            )}

            <PageList
              pages={sortedFiltered}
              onEdit={handleEdit}
              title="📄 Todas tus páginas"
              visible={allPagesVisible}
              onToggleVisible={toggleAllPagesVisible}
              showSelectAll
            />

            {pages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="mb-4 text-6xl">📋</div>
                <h3 className="text-xl font-semibold">No hay páginas guardadas</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-md">
                  Comienza añadiendo tus páginas web favoritas. Organízalas por categoría,
                  marca tus favoritas y expórtalas cuando lo necesites.
                </p>
                <Button onClick={handleAddNew} className="mt-4 gap-2">
                  <Plus className="h-4 w-4" />
                  Añadir tu primera página
                </Button>
              </motion.div>
            )}
          </>
        )}

        <div className="flex flex-col gap-4 rounded-xl border bg-card/50 p-4 backdrop-blur-sm">
          <h4 className="text-sm font-semibold text-center">Exportar y Respaldo</h4>
          <ExportOptions />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <BackupRestore />
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <div className="flex sm:hidden items-center justify-center gap-3 mb-3">
            <SocialButton href="https://wa.me/18498568535" label="WhatsApp" icon="💬" />
            <SocialButton href="https://www.tiktok.com/@curiosidadesdlamente" label="TikTok" icon="🎵" />
            <SocialButton href="https://www.instagram.com/jhonnysolutions" label="Instagram" icon="📷" />
            <SocialButton href="https://donanos.netlify.app/" label="PayPal" icon="💜" />
          </div>
          <p className="text-center text-xs text-muted-foreground">
            WEB Creada Por: Lic. Jhonny De La Rosa 2024 Reservados todos los derechos.
          </p>
          <p className="text-center text-[10px] text-muted-foreground/60 mt-1">
            NotePlus V.2 PRO — Datos almacenados en servidor con respaldo persistente.
          </p>
        </div>
      </footer>

      <AddPageDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} editPage={editingPage} />
    </div>
  )
}

function SocialButton({ href, label, icon }: { href: string; label: string; icon: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-sm transition-colors hover:bg-muted/80"
      title={label}
    >
      {icon}
    </a>
  )
}
