import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { DEFAULT_PAGES } from '@/lib/default-pages'

const DELETE_KEY = '2700'

// Seed only once per process lifetime, with concurrency guard
let seedPromise: Promise<void> | null = null

async function ensureDefaultPages() {
  if (seedPromise) return seedPromise

  seedPromise = (async () => {
    try {
      const count = await db.page.count()
      if (count === 0) {
        console.log('🌱 Seeding default pages...')
        await db.page.createMany({ data: DEFAULT_PAGES })
        console.log(`✅ Seeded ${DEFAULT_PAGES.length} pages.`)
      }
    } catch (error) {
      // Reset so it can retry next time
      seedPromise = null
      console.error('Seed failed:', error)
    }
  })()

  return seedPromise
}

// GET /api/pages - Obtener todas las páginas (auto-seed if empty)
export async function GET() {
  try {
    await ensureDefaultPages()

    const pages = await db.page.findMany({
      orderBy: { order: 'asc' },
    })
    return NextResponse.json(pages)
  } catch (error) {
    console.error('Error fetching pages:', error)
    return NextResponse.json({ error: 'Error al obtener páginas' }, { status: 500 })
  }
}

// POST /api/pages - Crear nueva página
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, url, category } = body

    if (!name || !description || !url) {
      return NextResponse.json(
        { error: 'Nombre, descripción y URL son requeridos' },
        { status: 400 }
      )
    }

    // Get the max order value
    const maxOrderPage = await db.page.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    })
    const nextOrder = (maxOrderPage?.order ?? -1) + 1

    const page = await db.page.create({
      data: {
        name,
        description,
        url,
        category: category || '',
        order: nextOrder,
      },
    })

    return NextResponse.json(page, { status: 201 })
  } catch (error) {
    console.error('Error creating page:', error)
    return NextResponse.json({ error: 'Error al crear página' }, { status: 500 })
  }
}

// PUT /api/pages - Actualizar múltiples páginas (backup restore)
export async function PUT(request: Request) {
  try {
    const body = await request.json()

    // Bulk restore from backup
    if (body.action === 'restore' && Array.isArray(body.pages)) {
      const existingUrls = await db.page.findMany({ select: { url: true } })
      const urlSet = new Set(existingUrls.map((p) => p.url))

      const maxOrderPage = await db.page.findFirst({
        orderBy: { order: 'desc' },
        select: { order: true },
      })
      let orderCounter = (maxOrderPage?.order ?? -1) + 1

      const pagesToCreate = body.pages
        .filter((bp: { url: string }) => !urlSet.has(bp.url))
        .map((bp: { name: string; description: string; url: string; category?: string; favorite?: boolean }) => ({
          name: bp.name,
          description: bp.description,
          url: bp.url,
          category: bp.category || '',
          favorite: bp.favorite || false,
          order: orderCounter++,
        }))

      if (pagesToCreate.length > 0) {
        await db.page.createMany({ data: pagesToCreate })
      }

      return NextResponse.json({ restored: pagesToCreate.length })
    }

    return NextResponse.json({ error: 'Acción no reconocida' }, { status: 400 })
  } catch (error) {
    console.error('Error in PUT /api/pages:', error)
    return NextResponse.json({ error: 'Error en la operación' }, { status: 500 })
  }
}

// DELETE /api/pages - Eliminar múltiples páginas (requiere clave)
export async function DELETE(request: Request) {
  try {
    // Verify delete key from headers
    const deleteKey = request.headers.get('x-delete-key')
    if (deleteKey !== DELETE_KEY) {
      return NextResponse.json(
        { error: 'Clave de eliminación incorrecta. Se requiere autorización.' },
        { status: 403 }
      )
    }

    const body = await request.json()

    if (body.action === 'deleteMultiple' && Array.isArray(body.ids)) {
      const result = await db.page.deleteMany({
        where: { id: { in: body.ids } },
      })
      return NextResponse.json({ deleted: result.count })
    }

    return NextResponse.json({ error: 'Acción no reconocida' }, { status: 400 })
  } catch (error) {
    console.error('Error deleting pages:', error)
    return NextResponse.json({ error: 'Error al eliminar' }, { status: 500 })
  }
}
