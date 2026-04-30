'use client'

import { Button } from '@/components/ui/button'
import { FileDown, Mail, FileSpreadsheet } from 'lucide-react'
import { usePageStore } from '@/stores/page-store'
import { toast } from 'sonner'

export function ExportOptions() {
  const pages = usePageStore((s) => s.pages)
  const selectedIds = usePageStore((s) => s.selectedIds)

  const getSelectedPages = () => {
    return selectedIds.length > 0
      ? pages.filter((p) => selectedIds.includes(p.id))
      : pages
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
      doc.text('Paginas Web - NotePlus V.2 PRO', 14, 15)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(12)
      doc.text(`Fecha: ${date}`, 14, 22)
      doc.text('Pagina oficial: https://notepluspro.netlify.app/', 14, 28)

      autoTable(doc, {
        startY: 35,
        head: [['Nombre', 'Descripcion', 'URL', 'Categoria']],
        body: selected.map((p) => [p.name, p.description, p.url, p.category || '-']),
        theme: 'striped',
        headStyles: { fillColor: [60, 60, 60], textColor: [255, 255, 255] },
        bodyStyles: { fontSize: 10 },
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

    const headers = ['Nombre', 'Descripcion', 'URL', 'Categoria', 'Favorito', 'Fecha']
    const rows = selected.map((p) => [
      `"${p.name}"`, `"${p.description}"`, `"${p.url}"`,
      `"${p.category || ''}"`, p.favorite ? 'Si' : 'No',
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

    let emailBody = 'Listado de Paginas Seleccionadas:\n\n'
    selected.forEach((page) => {
      emailBody += `Nombre: ${page.name}\nDescripcion: ${page.description}\nURL: ${page.url}\nCategoria: ${page.category || 'Sin categoria'}\n\n`
    })

    const subject = encodeURIComponent('Envio de Detalles de Paginas Seleccionadas - NotePlus PRO')
    const body = encodeURIComponent(emailBody)
    window.location.href = `mailto:?subject=${subject}&body=${body}`
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button onClick={downloadPdf} variant="outline" size="sm" className="gap-1.5">
        <FileDown className="h-4 w-4" /> Descargar PDF
      </Button>
      <Button onClick={downloadCsv} variant="outline" size="sm" className="gap-1.5">
        <FileSpreadsheet className="h-4 w-4" /> Exportar CSV
      </Button>
      <Button onClick={emailDetails} variant="outline" size="sm" className="gap-1.5">
        <Mail className="h-4 w-4" /> Enviar por Email
      </Button>
    </div>
  )
}
