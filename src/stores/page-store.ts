import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_PAGES } from '@/lib/default-pages'

// ========== TYPES ==========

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
  // Data
  pages: PageItem[]
  searchQuery: string
  selectedIds: string[]
  sortBy: SortOption
  sortDirection: SortDirection
  favoritesVisible: boolean
  allPagesVisible: boolean
  activeCategory: string | null
  hydrated: boolean

  // Core CRUD
  addPage: (page: Omit<PageItem, 'id' | 'favorite' | 'createdAt' | 'updatedAt' | 'order'>) => void
  editPage: (id: string, updates: Partial<Omit<PageItem, 'id' | 'createdAt' | 'updatedAt'>>) => boolean
  deletePage: (id: string) => void
  deleteMultiple: (ids: string[]) => void
  toggleFavorite: (id: string) => void
  restoreFromBackup: (backupPages: { name: string; description: string; url: string; category?: string; favorite?: boolean }[]) => number
  reorderPages: (fromIndex: number, toIndex: number) => void
  resetToDefaults: () => void

  // UI actions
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

// ========== CONSTANTS ==========

export const ADMIN_KEY = '2700'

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

// ========== HELPERS ==========

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function createDefaultPages(): PageItem[] {
  const now = new Date().toISOString()
  return DEFAULT_PAGES.map((p, i) => ({
    id: generateId(),
    name: p.name,
    description: p.description,
    url: p.url,
    category: p.category || '',
    favorite: p.favorite || false,
    order: p.order ?? i,
    createdAt: now,
    updatedAt: now,
  }))
}

// ========== STORE ==========

export const usePageStore = create<PageStore>()(
  persist(
    (set, get) => ({
      pages: [],
      searchQuery: '',
      selectedIds: [],
      sortBy: 'date',
      sortDirection: 'desc',
      favoritesVisible: true,
      allPagesVisible: true,
      activeCategory: null,
      hydrated: false,

      // ========== CRUD ==========

      addPage: (pageData) => {
        const pages = get().pages
        const now = new Date().toISOString()
        const maxOrder = pages.length > 0 ? Math.max(...pages.map((p) => p.order)) : -1
        const newPage: PageItem = {
          id: generateId(),
          name: pageData.name,
          description: pageData.description,
          url: pageData.url,
          category: pageData.category || '',
          favorite: false,
          order: maxOrder + 1,
          createdAt: now,
          updatedAt: now,
        }
        set({ pages: [...pages, newPage] })
      },

      editPage: (id, updates) => {
        const pages = get().pages
        const index = pages.findIndex((p) => p.id === id)
        if (index === -1) return false
        const updated = {
          ...pages[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        }
        const newPages = [...pages]
        newPages[index] = updated
        set({ pages: newPages })
        return true
      },

      deletePage: (id) => {
        set({
          pages: get().pages.filter((p) => p.id !== id),
          selectedIds: get().selectedIds.filter((sid) => sid !== id),
        })
      },

      deleteMultiple: (ids) => {
        const idSet = new Set(ids)
        set({
          pages: get().pages.filter((p) => !idSet.has(p.id)),
          selectedIds: get().selectedIds.filter((sid) => !idSet.has(sid)),
        })
      },

      toggleFavorite: (id) => {
        set({
          pages: get().pages.map((p) =>
            p.id === id
              ? { ...p, favorite: !p.favorite, updatedAt: new Date().toISOString() }
              : p
          ),
        })
      },

      restoreFromBackup: (backupPages) => {
        const pages = get().pages
        const existingUrls = new Set(pages.map((p) => p.url))
        let orderCounter = pages.length > 0 ? Math.max(...pages.map((p) => p.order)) + 1 : 0
        let restored = 0
        const now = new Date().toISOString()
        const newPages = [...pages]

        for (const bp of backupPages) {
          if (!existingUrls.has(bp.url)) {
            newPages.push({
              id: generateId(),
              name: bp.name,
              description: bp.description,
              url: bp.url,
              category: bp.category || '',
              favorite: bp.favorite || false,
              order: orderCounter++,
              createdAt: now,
              updatedAt: now,
            })
            restored++
          }
        }

        set({ pages: newPages })
        return restored
      },

      reorderPages: (fromIndex, toIndex) => {
        const pages = [...get().pages]
        const [moved] = pages.splice(fromIndex, 1)
        pages.splice(toIndex, 0, moved)
        set({ pages: pages.map((p, i) => ({ ...p, order: i })) })
      },

      resetToDefaults: () => {
        set({ pages: createDefaultPages(), selectedIds: [] })
      },

      // ========== UI ACTIONS ==========

      toggleSelect: (id) => {
        const selected = get().selectedIds
        set({
          selectedIds: selected.includes(id)
            ? selected.filter((sid) => sid !== id)
            : [...selected, id],
        })
      },

      selectAll: () => {
        set({ selectedIds: get().getFilteredPages().map((p) => p.id) })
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

      // ========== COMPUTED ==========

      getFilteredPages: () => {
        const { pages, searchQuery, activeCategory } = get()
        let filtered = [...pages]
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
        return filtered.sort((a, b) => a.order - b.order)
      },

      getFavoritePages: () => {
        return get().getFilteredPages().filter((p) => p.favorite)
      },

      getSortedPages: (pagesToSort) => {
        const { sortBy, sortDirection } = get()
        return [...pagesToSort].sort((a, b) => {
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
      },

      getCategories: () => {
        return Array.from(new Set(get().pages.map((p) => p.category).filter(Boolean))).sort()
      },
    }),
    {
      name: 'noteplus-pro-storage',
      partialize: (state) => ({
        pages: state.pages,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Mark as hydrated and seed defaults if empty
          if (!state.pages || state.pages.length === 0) {
            state.pages = createDefaultPages()
          }
          state.hydrated = true
        }
      },
    }
  )
)
