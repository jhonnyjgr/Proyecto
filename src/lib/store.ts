import { DEFAULT_PAGES } from './default-pages'
import { randomUUID } from 'crypto'

export interface PageData {
  id: string
  name: string
  description: string
  url: string
  category: string
  favorite: boolean
  order: number
  createdAt: string
  updatedAt: string
}

// In-memory store - survives across requests in the same function instance
// Auto-seeds with default pages on first access
let pagesStore: PageData[] | null = null
let initialized = false

function generateId(): string {
  return randomUUID()
}

function getStore(): PageData[] {
  if (!initialized) {
    initialized = true
    const now = new Date().toISOString()
    pagesStore = DEFAULT_PAGES.map((p, i) => ({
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
  return pagesStore!
}

// ========== READ OPERATIONS ==========

export function getAllPages(): PageData[] {
  return [...getStore()].sort((a, b) => a.order - b.order)
}

export function getPageById(id: string): PageData | undefined {
  return getStore().find((p) => p.id === id)
}

export function getMaxOrder(): number {
  const store = getStore()
  if (store.length === 0) return -1
  return Math.max(...store.map((p) => p.order))
}

// ========== WRITE OPERATIONS ==========

export function createPage(data: {
  name: string
  description: string
  url: string
  category?: string
  favorite?: boolean
}): PageData {
  const store = getStore()
  const now = new Date().toISOString()
  const page: PageData = {
    id: generateId(),
    name: data.name,
    description: data.description,
    url: data.url,
    category: data.category || '',
    favorite: data.favorite || false,
    order: getMaxOrder() + 1,
    createdAt: now,
    updatedAt: now,
  }
  store.push(page)
  return page
}

export function updatePage(id: string, updates: Partial<Omit<PageData, 'id' | 'createdAt'>>): PageData | null {
  const store = getStore()
  const index = store.findIndex((p) => p.id === id)
  if (index === -1) return null

  store[index] = {
    ...store[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  return store[index]
}

export function deletePage(id: string): boolean {
  const store = getStore()
  const index = store.findIndex((p) => p.id === id)
  if (index === -1) return false
  store.splice(index, 1)
  return true
}

export function deleteMultiplePages(ids: string[]): number {
  const store = getStore()
  const idSet = new Set(ids)
  const before = store.length
  const remaining = store.filter((p) => !idSet.has(p.id))
  const deleted = before - remaining.length
  pagesStore = remaining
  return deleted
}

export function restorePages(
  backupPages: { name: string; description: string; url: string; category?: string; favorite?: boolean }[]
): number {
  const store = getStore()
  const existingUrls = new Set(store.map((p) => p.url))
  let orderCounter = getMaxOrder() + 1
  let restored = 0
  const now = new Date().toISOString()

  for (const bp of backupPages) {
    if (!existingUrls.has(bp.url)) {
      store.push({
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
  return restored
}
