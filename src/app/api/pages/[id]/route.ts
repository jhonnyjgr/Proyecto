import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

const ADMIN_KEY = '2700'

// GET /api/pages/[id] - Obtener una página específica
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const page = await db.page.findUnique({ where: { id } })
    if (!page) {
      return NextResponse.json({ error: 'Página no encontrada' }, { status: 404 })
    }
    return NextResponse.json(page)
  } catch (error) {
    console.error('Error fetching page:', error)
    return NextResponse.json({ error: 'Error al obtener página' }, { status: 500 })
  }
}

// PATCH /api/pages/[id] - Actualizar una página (requiere clave)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin key from headers for edit operations
    const adminKey = request.headers.get('x-admin-key')
    if (adminKey !== ADMIN_KEY) {
      return NextResponse.json(
        { error: 'Clave de edición incorrecta. Se requiere autorización.' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()

    const page = await db.page.update({
      where: { id },
      data: body,
    })

    return NextResponse.json(page)
  } catch (error) {
    console.error('Error updating page:', error)
    return NextResponse.json({ error: 'Error al actualizar página' }, { status: 500 })
  }
}

// DELETE /api/pages/[id] - Eliminar una página (requiere clave)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify delete key from headers
    const deleteKey = request.headers.get('x-delete-key')
    if (deleteKey !== ADMIN_KEY) {
      return NextResponse.json(
        { error: 'Clave de eliminación incorrecta. Se requiere autorización.' },
        { status: 403 }
      )
    }

    const { id } = await params
    await db.page.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting page:', error)
    return NextResponse.json({ error: 'Error al eliminar página' }, { status: 500 })
  }
}
