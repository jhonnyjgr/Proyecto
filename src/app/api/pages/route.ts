import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { DEFAULT_PAGES } from '@/lib/default-pages'

const DELETE_KEY = '2700'

// Auto-seed flag to avoid repeated checks
let hasCheckedSeed = false

async function ensureDefaultPages() {
  if (hasCheckedSeed) return

  const count = await db.page.count()
  if (count === 0) {
    console.log('🌱 Database is empty. Seeding default pages...')
    for (const page of DEFAULT_PAGES) {
      await db.page.create({ data: page })
    }
    console.log(`✅ Seeded ${DEFAULT_PAGES.length} default pages.`)
  }

  hasCheckedSeed = true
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

// PUT /api/pages - Actualizar múltiples páginas (reordenar, backup restore)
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

      const newPages: Awaited<ReturnType<typeof db.page.create>>[] = []
      for (const bp of body.pages) {
        if (!urlSet.has(bp.url)) {
          const page = await db.page.create({
            data: {
              name: bp.name,
              description: bp.description,
              url: bp.url,
              category: bp.category || '',
              favorite: bp.favorite || false,
              order: orderCounter++,
            },
          })
          newPages.push(page)
        }
      }

      return NextResponse.json({ restored: newPages.length, pages: newPages })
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
