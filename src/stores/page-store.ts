import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_PAGES } from '@/lib/default-pages'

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
  initialized: boolean

  // Init
  initializeStore: () => void

  // Core actions (all client-side)
  addPage: (page: Omit<PageItem, 'id' | 'favorite' | 'createdAt' | 'updatedAt' | 'order'>) => void
  editPage: (id: string, updates: Partial<Omit<PageItem, 'id' | 'createdAt' | 'updatedAt'>>) => boolean
  deletePage: (id: string) => boolean
  deleteMultiple: (ids: string[]) => void
  toggleFavorite: (id: string) => void
  restoreFromBackup: (backupPages: { name: string; description: string; url: string; category?: string; favorite?: boolean }[]) => number
  reorderPages: (fromIndex: number, toIndex: number) => void
  resetToDefaults: () => void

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

const ADMIN_KEY = '2700'

function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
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

export { ADMIN_KEY }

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
      isLoading: true,
      initialized: false,

      initializeStore: () => {
        const { pages, initialized } = get()
        if (!initialized || pages.length === 0) {
          set({
            pages: createDefaultPages(),
            isLoading: false,
            initialized: true,
          })
        } else {
          set({ isLoading: false, initialized: true })
        }
      },

      // ========== CLIENT-SIDE CRUD ==========

      addPage: (pageData) => {
        const store = get().pages
        const now = new Date().toISOString()
        const maxOrder = store.length > 0 ? Math.max(...store.map((p) => p.order)) : -1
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
        set({ pages: [...store, newPage] })
      },

      editPage: (id, updates) => {
        const store = get().pages
        const index = store.findIndex((p) => p.id === id)
        if (index === -1) return false

        const updated = {
          ...store[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        }
        const newPages = [...store]
        newPages[index] = updated
        set({ pages: newPages })
        return true
      },

      deletePage: (id) => {
        const store = get().pages
        const exists = store.some((p) => p.id === id)
        if (!exists) return false
        set({
          pages: store.filter((p) => p.id !== id),
          selectedIds: get().selectedIds.filter((sid) => sid !== id),
        })
        return true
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
            p.id === id ? { ...p, favorite: !p.favorite, updatedAt: new Date().toISOString() } : p
          ),
        })
      },

      restoreFromBackup: (backupPages) => {
        const store = get().pages
        const existingUrls = new Set(store.map((p) => p.url))
        let orderCounter = store.length > 0 ? Math.max(...store.map((p) => p.order)) + 1 : 0
        let restored = 0
        const now = new Date().toISOString()
        const newPages = [...store]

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
        const reordered = pages.map((p, i) => ({ ...p, order: i }))
        set({ pages: reordered })
      },

      resetToDefaults: () => {
        set({
          pages: createDefaultPages(),
          selectedIds: [],
        })
      },

      // ========== LOCAL UI ACTIONS ==========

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
        return filtered.sort((a, b) => a.order - b.order)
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
    }),
    {
      name: 'noteplus-pro-storage',
      partialize: (state) => ({
        pages: state.pages,
        initialized: state.initialized,
      }),
    }
  )
)
