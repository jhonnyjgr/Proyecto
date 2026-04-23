'use client'

import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { usePageStore } from '@/stores/page-store'
import { useRef, forwardRef, useImperativeHandle } from 'react'

export interface SearchBarHandle {
  focus: () => void
}

export const SearchBar = forwardRef<SearchBarHandle>(function SearchBar(_, ref) {
  const inputRef = useRef<HTMLInputElement>(null)
  const searchQuery = usePageStore((s) => s.searchQuery)
  const setSearchQuery = usePageStore((s) => s.setSearchQuery)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
  }))

  return (
    <div className="plasma-search-container mx-auto my-6 max-w-xl">
      <div className="flex items-center gap-2 rounded-xl px-4 py-3">
        <Search className="h-5 w-5 shrink-0 text-white/80" />
        <Input
          ref={inputRef}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar páginas por nombre, descripción o URL..."
          className="border-0 bg-transparent text-white placeholder:text-white/60 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
    </div>
  )
})
