import { NextResponse } from 'next/server'
import { getAllPages, createPage, restorePages, deleteMultiplePages } from '@/lib/store'

const DELETE_KEY = '2700'

// GET /api/pages - Obtener todas las páginas
export async function GET() {
  try {
    const pages = getAllPages()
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

    const page = createPage({ name, description, url, category })
    return NextResponse.json(page, { status: 201 })
  } catch (error) {
    console.error('Error creating page:', error)
    return NextResponse.json({ error: 'Error al crear página' }, { status: 500 })
  }
}

// PUT /api/pages - Restaurar backup
export async function PUT(request: Request) {
  try {
    const body = await request.json()

    if (body.action === 'restore' && Array.isArray(body.pages)) {
      const restored = restorePages(body.pages)
      return NextResponse.json({ restored })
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
    const deleteKey = request.headers.get('x-delete-key')
    if (deleteKey !== DELETE_KEY) {
      return NextResponse.json(
        { error: 'Clave de eliminación incorrecta. Se requiere autorización.' },
        { status: 403 }
      )
    }

    const body = await request.json()

    if (body.action === 'deleteMultiple' && Array.isArray(body.ids)) {
      const deleted = deleteMultiplePages(body.ids)
      return NextResponse.json({ deleted })
    }

    return NextResponse.json({ error: 'Acción no reconocida' }, { status: 400 })
  } catch (error) {
    console.error('Error deleting pages:', error)
    return NextResponse.json({ error: 'Error al eliminar' }, { status: 500 })
  }
}
