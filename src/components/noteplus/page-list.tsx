'use client'

import { usePageStore, type PageItem } from '@/stores/page-store'
import { PageCard } from './page-card'
import { AnimatePresence } from 'framer-motion'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface PageListProps {
  pages: PageItem[]
  onEdit: (page: PageItem) => void
  title: string
  visible: boolean
  onToggleVisible: () => void
  showSelectAll?: boolean
}

function SortablePageCard({
  page,
  onEdit,
}: {
  page: PageItem
  onEdit: (page: PageItem) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.8 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <div {...listeners} className="contents">
        <PageCard page={page} onEdit={onEdit} isDragOverlay={isDragging} />
      </div>
    </div>
  )
}

export function PageList({
  pages,
  onEdit,
  title,
  visible,
  onToggleVisible,
  showSelectAll,
}: PageListProps) {
  const reorderPages = usePageStore((s) => s.reorderPages)
  const selectAll = usePageStore((s) => s.selectAll)
  const deselectAll = usePageStore((s) => s.deselectAll)
  const selectedIds = usePageStore((s) => s.selectedIds)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = pages.findIndex((p) => p.id === active.id)
      const newIndex = pages.findIndex((p) => p.id === over.id)
      if (oldIndex !== -1 && newIndex !== -1) {
        // Calculate global indices based on the full pages array
        const allPages = usePageStore.getState().pages
        const activeGlobalIndex = allPages.findIndex((p) => p.id === active.id)
        const overGlobalIndex = allPages.findIndex((p) => p.id === over.id)
        if (activeGlobalIndex !== -1 && overGlobalIndex !== -1) {
          reorderPages(activeGlobalIndex, overGlobalIndex)
        }
      }
    }
  }

  const allSelected = pages.length > 0 && pages.every((p) => selectedIds.includes(p.id))

  return (
    <div className="rounded-xl border bg-card/50 backdrop-blur-sm p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          {title}
          <BadgeCount count={pages.length} />
        </h3>
        <div className="flex items-center gap-2">
          {showSelectAll && pages.length > 0 && (
            <button
              onClick={() => (allSelected ? deselectAll() : selectAll())}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <div
                className={`flex h-4 w-4 items-center justify-center rounded border ${
                  allSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-input'
                }`}
              >
                {allSelected && <Check className="h-3 w-3" />}
              </div>
              Seleccionar todo
            </button>
          )}
          <button
            onClick={onToggleVisible}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {visible ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      </div>

      {visible && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={pages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
              <AnimatePresence mode="popLayout">
                {pages.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No hay páginas en esta sección
                  </p>
                ) : (
                  pages.map((page) => (
                    <SortablePageCard key={page.id} page={page} onEdit={onEdit} />
                  ))
                )}
              </AnimatePresence>
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  )
}

function BadgeCount({ count }: { count: number }) {
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/10 px-1.5 text-xs font-medium text-primary">
      {count}
    </span>
  )
}

function Check({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
