import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { ChevronRight, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { listDocuments } from '../../../services/documentService'

// File-type box colours matching the design: PDF=red, DOC=blue, XLS=green, other=gray
const FILE_TYPE_STYLE = {
  PDF: { bg: '#DC2626', label: 'PDF' },
  DOC: { bg: '#2563EB', label: 'DOC' },
  DOCX: { bg: '#2563EB', label: 'DOC' },
  XLS: { bg: '#16A34A', label: 'XLS' },
  XLSX: { bg: '#16A34A', label: 'XLS' },
  PPT: { bg: '#EA580C', label: 'PPT' },
  ZIP: { bg: '#7C3AED', label: 'ZIP' },
}

function FileTypeBox({ fileType }) {
  const style = FILE_TYPE_STYLE[fileType?.toUpperCase()] ?? { bg: '#374151', label: fileType ?? 'FILE' }
  return (
    <div
      className="w-10 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 shadow-md"
      style={{ backgroundColor: style.bg }}
    >
      {/* White paper icon lines */}
      <div className="w-5 h-6 bg-white/20 rounded-sm relative flex flex-col items-center justify-center gap-0.5">
        <div className="w-3 h-px bg-white/70 rounded" />
        <div className="w-3 h-px bg-white/70 rounded" />
        <div className="w-2 h-px bg-white/70 rounded self-start ml-1" />
        <span className="absolute -bottom-1 text-[7px] font-black text-white tracking-tight leading-none">
          {style.label}
        </span>
      </div>
    </div>
  )
}

function DocEntry({ doc, index }) {
  const { i18n, t } = useTranslation()
  const isBn = i18n.language === 'bn'
  const title = isBn ? (doc.titleBn || doc.title) : (doc.titleEn || doc.title)
  const ministry = doc.ministryName || doc.ministry || ''
  const fileType = doc.fileType || doc.file_type || 'PDF'
  const fileSize = doc.fileSize || doc.file_size || ''
  const date = doc.createdAt
    ? new Date(doc.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : (doc.date || '')

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-white/[0.04] transition-colors group"
    >
      <FileTypeBox fileType={fileType} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-white line-clamp-2 leading-snug mb-0.5">
          {title}
        </p>
        <p className="text-[10px] text-gray-500 truncate">{ministry}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[10px] text-gray-600">{fileType}{fileSize ? ` • ${fileSize}` : ''}</span>
        </div>
      </div>

      {/* Date + Download */}
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <span className="text-[9px] text-gray-600 whitespace-nowrap">{date}</span>
        <button
          className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-bd-green hover:bg-bd-green/10 transition-colors"
          aria-label={t('common.download')}
        >
          <Download className="h-3 w-3" />
        </button>
      </div>
    </motion.div>
  )
}

export function RecentDocuments() {
  const { t } = useTranslation()
  const [docs, setDocs] = useState([])

  useEffect(() => {
    listDocuments({ page: 1, limit: 5 })
      .then(data => setDocs(Array.isArray(data) ? data : (data?.documents ?? data?.data ?? [])))
      .catch(() => {})
  }, [])

  return (
    <div className="p-3 border-b border-white/[0.07]">
      {/* Section header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[12px] font-semibold text-white">{t('document.recentlyAdded')}</h3>
        <button className="flex items-center gap-0.5 text-[10px] text-bd-green hover:text-bd-green/80 transition-colors">
          {t('common.viewAll')} <ChevronRight className="h-3 w-3" />
        </button>
      </div>

      <div className="space-y-0.5">
        {docs.map((doc, i) => (
          <DocEntry key={doc.id ?? i} doc={doc} index={i} />
        ))}
      </div>
    </div>
  )
}
