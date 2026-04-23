export const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e',
  '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef',
]

export const DEFAULT_CATEGORIES = [
  'Redes Sociales',
  'Trabajo',
  'Entretenimiento',
  'Educación',
  'Noticias',
  'Compras',
  'Herramientas',
  'Personal',
  'Tecnología',
  'Otros',
]

export function getCategoryColor(category: string): string {
  if (!category) return '#8b5cf6'
  let hash = 0
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % CATEGORY_COLORS.length
  return CATEGORY_COLORS[index]
}

export function getFaviconUrl(url: string): string {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`
  } catch {
    return ''
  }
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
