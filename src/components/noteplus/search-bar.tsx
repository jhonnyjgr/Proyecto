'use client'

import { Search, Sparkles, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { usePageStore } from '@/stores/page-store'
import { useRef, useImperativeHandle, useState, useCallback, useEffect } from 'react'

export interface SearchBarHandle {
  focus: () => void
}

interface SearchBarProps {
  ref?: React.Ref<SearchBarHandle>
}

const SEARCH_MESSAGES = [
  'Buscando',
  'Buscando.',
  'Buscando..',
  'Buscando...',
  'Analizando contenido',
  'Analizando contenido.',
  'Analizando contenido..',
  'Analizando contenido...',
  'Procesando resultados',
  'Procesando resultados.',
  'Procesando resultados..',
  'Procesando resultados...',
]

export function SearchBar({ ref }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const searchQuery = usePageStore((s) => s.searchQuery)
  const setSearchQuery = usePageStore((s) => s.setSearchQuery)
  const [isSearching, setIsSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const animFrameRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
  }))

  // Clean up animation on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        clearTimeout(animFrameRef.current)
      }
    }
  }, [])

  const handleAiSearch = useCallback(() => {
    const query = searchQuery.trim()
    if (!query) {
      // If no query, just focus the input
      inputRef.current?.focus()
      return
    }

    setIsSearching(true)
    setSearchMessage('Buscando')

    // Animate the searching messages
    let idx = 0
    const animateMessages = () => {
      idx = (idx + 1) % SEARCH_MESSAGES.length
      setSearchMessage(SEARCH_MESSAGES[idx])
      animFrameRef.current = setTimeout(animateMessages, 350)
    }

    animFrameRef.current = setTimeout(animateMessages, 350)

    // After 2 seconds, stop the animation and show results
    setTimeout(() => {
      if (animFrameRef.current) {
        clearTimeout(animFrameRef.current)
      }
      setSearchMessage(`Se encontraron resultados para "${query}"`)
      setTimeout(() => {
        setIsSearching(false)
      }, 1200)
    }, 2000)
  }, [searchQuery])

  return (
    <div className={`plasma-search-container mx-auto my-6 max-w-xl${isSearching ? ' ai-searching' : ''}`}>
      <div className="flex items-center gap-2 rounded-xl px-4 py-3">
        {isSearching ? (
          <Loader2 className="h-5 w-5 shrink-0 text-white/80 animate-spin" />
        ) : (
          <Search className="h-5 w-5 shrink-0 text-white/80" />
        )}
        <Input
          ref={inputRef}
          value={isSearching ? searchMessage : searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAiSearch()
          }}
          placeholder="Buscar páginas por nombre, descripción o URL..."
          className="border-0 bg-transparent text-white placeholder:text-white/60 focus-visible:ring-0 focus-visible:ring-offset-0"
          readOnly={isSearching}
        />
        <Button
          onClick={handleAiSearch}
          disabled={isSearching}
          className="shrink-0 gap-1.5 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm h-8 px-3"
          size="sm"
        >
          {isSearching ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span className="text-xs font-medium">
            {isSearching ? 'Buscando...' : 'Buscar AI'}
          </span>
        </Button>
      </div>
    </div>
  )
}
