'use client'

import { Button } from '@/components/ui/button'
import { FileDown, Mail, FileSpreadsheet } from 'lucide-react'
import { usePageStore } from '@/stores/page-store'
import { toast } from 'sonner'

export function ExportOptions() {
  const pages = usePageStore((s) => s.pages)
  const selectedIds = usePageStore((s) => s.selectedIds)

  const getSelectedPages = () => {
    if (selectedIds.length > 0) {
      return pages.filter((p) => selectedIds.includes(p.id))
    }
    return pages
  }

  const downloadPdf = async () => {
    const selected = getSelectedPages()
    if (selected.length === 0) {
      toast.error('Selecciona al menos una página')
      return
    }

    try {
      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default

      const doc = new jsPDF('landscape')
      const date = new Date().toLocaleDateString('es-ES')

      doc.setFont('helvetica', 'bolditalic')
      doc.setFontSize(16)
      doc.setTextColor(40)
      doc.text('Páginas Web - NotePlus V.2 PRO', 14, 15)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(12)
      doc.text(`Fecha: ${date}`, 14, 22)
      doc.text('Página oficial: https://notepluspro.netlify.app/', 14, 28)

      autoTable(doc, {
        startY: 35,
        head: [['Nombre', 'Descripción', 'URL', 'Categoría']],
        body: selected.map((p) => [p.name, p.description, p.url, p.category || '-']),
        theme: 'striped',
        headStyles: { fillColor: [60, 60, 60], textColor: [255, 255, 255] },
        bodyStyles: { fontSize: 10 },
        didDrawPage: (data) => {
          doc.setFontSize(10)
          doc.setTextColor(150)
          doc.text(
            'Web creada por Aprende Con Jhonny, Reservados todos los derechos.',
            data.settings.margin.left,
            doc.internal.pageSize.height - 10
          )
        },
      })

      doc.save(`NotePlus_PRO_${Date.now()}.pdf`)
      toast.success('PDF descargado exitosamente')
    } catch (error) {
      toast.error('Error al generar el PDF')
      console.error(error)
    }
  }

  const downloadCsv = () => {
    const selected = getSelectedPages()
    if (selected.length === 0) {
      toast.error('Selecciona al menos una página')
      return
    }

    const headers = ['Nombre', 'Descripción', 'URL', 'Categoría', 'Favorito', 'Fecha de creación']
    const rows = selected.map((p) => [
      `"${p.name}"`,
      `"${p.description}"`,
      `"${p.url}"`,
      `"${p.category || ''}"`,
      p.favorite ? 'Sí' : 'No',
      new Date(p.createdAt).toLocaleDateString('es-ES'),
    ])

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `NotePlus_PRO_${Date.now()}.csv`
    link.click()
    URL.revokeObjectURL(link.href)

    toast.success('CSV descargado exitosamente')
  }

  const emailDetails = () => {
    const selected = getSelectedPages()
    if (selected.length === 0) {
      toast.error('Selecciona al menos una página')
      return
    }

    let emailBody = 'Listado de Páginas Seleccionadas:\n\n'
    selected.forEach((page) => {
      emailBody += `Nombre: ${page.name}\nDescripción: ${page.description}\nURL: ${page.url}\nCategoría: ${page.category || 'Sin categoría'}\n\n`
    })

    const subject = encodeURIComponent('Envío de Detalles de Páginas Seleccionadas - NotePlus PRO')
    const body = encodeURIComponent(emailBody)
    window.location.href = `mailto:?subject=${subject}&body=${body}`
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button onClick={downloadPdf} variant="outline" size="sm" className="gap-1.5">
        <FileDown className="h-4 w-4" />
        Descargar PDF
      </Button>
      <Button onClick={downloadCsv} variant="outline" size="sm" className="gap-1.5">
        <FileSpreadsheet className="h-4 w-4" />
        Exportar CSV
      </Button>
      <Button onClick={emailDetails} variant="outline" size="sm" className="gap-1.5">
        <Mail className="h-4 w-4" />
        Enviar por Email
      </Button>
    </div>
  )
}
