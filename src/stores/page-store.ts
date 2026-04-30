import { create } from 'zustand'

export interface PageItem {
  id: string
  name: string
  description: string
  url: string
  category: string
  favorite: boolean
  createdAt: string
  updatedAt: string
  order: number
}

export type SortOption = 'name' | 'date' | 'category'
export type SortDirection = 'asc' | 'desc'

interface PageStore {
  pages: PageItem[]
  searchQuery: string
  selectedIds: string[]
  sortBy: SortOption
  sortDirection: SortDirection
  favoritesVisible: boolean
  allPagesVisible: boolean
  activeCategory: string | null
  isLoading: boolean

  // Core actions
  fetchPages: () => Promise<void>
  addPage: (page: Omit<PageItem, 'id' | 'favorite' | 'createdAt' | 'updatedAt' | 'order'>) => Promise<void>
  editPage: (id: string, updates: Partial<Omit<PageItem, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>
  deletePage: (id: string) => Promise<void>
  deleteMultiple: (ids: string[]) => Promise<void>
  toggleFavorite: (id: string) => Promise<void>
  restoreFromBackup: (backupPages: { name: string; description: string; url: string; category?: string; favorite?: boolean }[]) => Promise<void>
  reorderPages: (fromIndex: number, toIndex: number) => void

  // UI actions (local only)
  toggleSelect: (id: string) => void
  selectAll: () => void
  deselectAll: () => void
  setSearchQuery: (query: string) => void
  setSortBy: (sortBy: SortOption) => void
  setSortDirection: (dir: SortDirection) => void
  toggleFavoritesVisible: () => void
  toggleAllPagesVisible: () => void
  setActiveCategory: (category: string | null) => void

  // Computed helpers
  getFilteredPages: () => PageItem[]
  getFavoritePages: () => PageItem[]
  getSortedPages: (pages: PageItem[]) => PageItem[]
  getCategories: () => string[]
}

export const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e',
  '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef',
  '#ec4899', '#6366f1'
]

export function getCategoryColor(category: string): string {
  if (!category) return '#6b7280'
  let hash = 0
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash)
  }
  return CATEGORY_COLORS[Math.abs(hash) % CATEGORY_COLORS.length]
}

export const usePageStore = create<PageStore>()((set, get) => ({
  pages: [],
  searchQuery: '',
  selectedIds: [],
  sortBy: 'date',
  sortDirection: 'desc',
  favoritesVisible: true,
  allPagesVisible: true,
  activeCategory: null,
  isLoading: true,

  // ========== SERVER-SYNCED ACTIONS ==========

  fetchPages: async () => {
    set({ isLoading: true })
    try {
      const res = await fetch('/api/pages')
      if (res.ok) {
        const pages = await res.json()
        set({ pages, isLoading: false })
      } else {
        set({ isLoading: false })
      }
    } catch {
      set({ isLoading: false })
    }
  },

  addPage: async (pageData) => {
    try {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pageData),
      })
      if (res.ok) {
        const newPage = await res.json()
        set({ pages: [...get().pages, newPage] })
      }
    } catch (error) {
      console.error('Error adding page:', error)
    }
  },

  editPage: async (id, updates) => {
    try {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': '2700' },
        body: JSON.stringify(updates),
      })
      if (res.ok) {
        const updatedPage = await res.json()
        set({
          pages: get().pages.map((p) => (p.id === id ? updatedPage : p)),
        })
      }
    } catch (error) {
      console.error('Error editing page:', error)
    }
  },

  deletePage: async (id) => {
    try {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'DELETE',
        headers: { 'x-delete-key': '2700' },
      })
      if (res.ok) {
        set({
          pages: get().pages.filter((p) => p.id !== id),
          selectedIds: get().selectedIds.filter((sid) => sid !== id),
        })
      }
    } catch (error) {
      console.error('Error deleting page:', error)
    }
  },

  deleteMultiple: async (ids) => {
    try {
      const res = await fetch('/api/pages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-delete-key': '2700' },
        body: JSON.stringify({ action: 'deleteMultiple', ids }),
      })
      if (res.ok) {
        const idSet = new Set(ids)
        set({
          pages: get().pages.filter((p) => !idSet.has(p.id)),
          selectedIds: get().selectedIds.filter((sid) => !idSet.has(sid)),
        })
      }
    } catch (error) {
      console.error('Error deleting multiple pages:', error)
    }
  },

  toggleFavorite: async (id) => {
    const page = get().pages.find((p) => p.id === id)
    if (!page) return

    try {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': '2700' },
        body: JSON.stringify({ favorite: !page.favorite }),
      })
      if (res.ok) {
        set({
          pages: get().pages.map((p) =>
            p.id === id ? { ...p, favorite: !p.favorite } : p
          ),
        })
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
    }
  },

  restoreFromBackup: async (backupPages) => {
    try {
      const res = await fetch('/api/pages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore', pages: backupPages }),
      })
      if (res.ok) {
        const result = await res.json()
        if (result.restored > 0) {
          // Refetch all pages to get the restored ones
          await get().fetchPages()
        }
      }
    } catch (error) {
      console.error('Error restoring backup:', error)
    }
  },

  // ========== LOCAL UI ACTIONS ==========

  reorderPages: (fromIndex, toIndex) => {
    const pages = [...get().pages]
    const [moved] = pages.splice(fromIndex, 1)
    pages.splice(toIndex, 0, moved)
    // Update order values
    const reordered = pages.map((p, i) => ({ ...p, order: i }))
    set({ pages: reordered })
  },

  toggleSelect: (id) => {
    const selected = get().selectedIds
    if (selected.includes(id)) {
      set({ selectedIds: selected.filter((sid) => sid !== id) })
    } else {
      set({ selectedIds: [...selected, id] })
    }
  },

  selectAll: () => {
    const filtered = get().getFilteredPages()
    set({ selectedIds: filtered.map((p) => p.id) })
  },

  deselectAll: () => {
    set({ selectedIds: [] })
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSortBy: (sortBy) => set({ sortBy }),
  setSortDirection: (dir) => set({ sortDirection: dir }),
  toggleFavoritesVisible: () => set({ favoritesVisible: !get().favoritesVisible }),
  toggleAllPagesVisible: () => set({ allPagesVisible: !get().allPagesVisible }),
  setActiveCategory: (category) => set({ activeCategory: category }),

  // ========== COMPUTED HELPERS ==========

  getFilteredPages: () => {
    const { pages, searchQuery, activeCategory } = get()
    let filtered = pages
    if (activeCategory) {
      filtered = filtered.filter((p) => p.category === activeCategory)
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.url.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
    }
    return filtered
  },

  getFavoritePages: () => {
    return get().getFilteredPages().filter((p) => p.favorite)
  },

  getSortedPages: (pagesToSort) => {
    const { sortBy, sortDirection } = get()
    const sorted = [...pagesToSort].sort((a, b) => {
      let cmp = 0
      switch (sortBy) {
        case 'name':
          cmp = a.name.localeCompare(b.name)
          break
        case 'date':
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'category':
          cmp = a.category.localeCompare(b.category)
          break
      }
      return sortDirection === 'desc' ? -cmp : cmp
    })
    return sorted
  },

  getCategories: () => {
    const categories = new Set(get().pages.map((p) => p.category).filter(Boolean))
    return Array.from(categories).sort()
  },
}))
