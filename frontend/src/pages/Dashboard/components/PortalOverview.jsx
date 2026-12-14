import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Files, Scale, ScrollText, Users, Building2, Newspaper } from 'lucide-react'
import { getStats } from '../../../services/documentService'

const STATS = [
  { key: 'total',      labelKey: 'stats.total',      icon: Files,     accent: 'bg-bd-green/15 text-bd-green' },
  { key: 'ministries', labelKey: 'stats.ministries',  icon: Building2, accent: 'bg-blue-500/15 text-blue-400' },
  { key: 'acts',       labelKey: 'stats.acts',        icon: Scale,     accent: 'bg-violet-500/15 text-violet-400' },
  { key: 'circulars',  labelKey: 'stats.circulars',   icon: ScrollText,accent: 'bg-amber-500/15 text-amber-400' },
  { key: 'gazettes',   labelKey: 'stats.gazettes',    icon: Newspaper, accent: 'bg-teal-500/15 text-teal-400' },
  { key: 'visitors',   labelKey: 'stats.visitors',    icon: Users,     accent: 'bg-pink-500/15 text-pink-400' },
]

function StatCard({ labelKey, value, icon: Icon, accent, index }) {
  const { t } = useTranslation()
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="rounded-lg bg-white/[0.04] border border-white/[0.07] p-2.5 hover:bg-white/[0.07] transition-colors"
    >
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-[9px] text-gray-500 uppercase tracking-wider leading-none line-clamp-1">
          {t(labelKey)}
        </p>
        <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${accent}`}>
          <Icon className="h-3 w-3" />
        </div>
      </div>
      <p className="text-base font-bold text-white leading-none">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
    </motion.div>
  )
}

export function PortalOverview() {
  const { t } = useTranslation()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getStats().then(setStats).catch(() => {})
  }, [])

  return (
    <div className="p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[12px] font-semibold text-white">{t('portal.overview')}</h3>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-bd-green animate-pulse" />
          <span className="text-[10px] text-bd-green font-medium">{t('portal.statusLive')}</span>
        </div>
      </div>

      {/* 6-stat grid — 2 columns matching design */}
      <div className="grid grid-cols-2 gap-2">
        {STATS.map((stat, i) => (
          <StatCard
            key={stat.key}
            labelKey={stat.labelKey}
            value={stats ? (stats[stat.key] ?? 0) : '—'}
            icon={stat.icon}
            accent={stat.accent}
            index={i}
          />
        ))}
      </div>

      <p className="mt-3 text-[9px] text-gray-600 text-center leading-relaxed">
        {t('stats.dataNote')}
      </p>
    </div>
  )
}
