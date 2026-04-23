import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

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

// PATCH /api/pages/[id] - Actualizar una página
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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

// DELETE /api/pages/[id] - Eliminar una página
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.page.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting page:', error)
    return NextResponse.json({ error: 'Error al eliminar página' }, { status: 500 })
  }
}
