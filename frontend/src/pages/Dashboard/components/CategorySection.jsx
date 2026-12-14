import { motion } from 'motion/react'
import { ChevronRight, Scale, Building2, TrendingUp, Heart, BookOpen, Leaf, FileBadge, Newspaper, BarChart3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '@/components/common/GlassCard'
import { categories, quickAccessLinks } from '../data/categories'

const ICON_MAP = {
  scale:     Scale,
  building:  Building2,
  trending:  TrendingUp,
  heart:     Heart,
  book:      BookOpen,
  leaf:      Leaf,
  'file-badge': FileBadge,
  newspaper:    Newspaper,
  'bar-chart':  BarChart3,
  'book-open':  BookOpen,
}

export function CategorySection() {
  const { t, i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Browse by Category */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-white">{t('document.browseByCategory')}</h2>
          <button className="flex items-center gap-1 text-[11px] text-bd-green hover:text-bd-green/80 transition-colors">
            {t('document.viewAll')}
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {categories.map((cat, i) => {
            const Icon = ICON_MAP[cat.icon] || Scale
            return (
              <motion.button
                key={cat.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2.5 p-2.5 rounded-lg border border-white/[0.06] hover:border-white/15 bg-white/[0.03] hover:bg-white/[0.07] transition-all text-left"
              >
                <div className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${cat.accent}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className={`text-[11px] font-medium text-white truncate ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? cat.nameBn : cat.name}
                  </p>
                  <p className="text-[10px] text-gray-500">{cat.count.toLocaleString()}</p>
                </div>
              </motion.button>
            )
          })}
        </div>
      </GlassCard>

      {/* Quick Access */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-white">{t('category.quickAccess')}</h2>
          <button className="flex items-center gap-1 text-[11px] text-bd-green hover:text-bd-green/80 transition-colors">
            {t('category.viewAll')} <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="space-y-1.5">
          {quickAccessLinks.map((link) => {
            const Icon = ICON_MAP[link.icon] || FileBadge
            return (
              <button
                key={link.id}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/[0.06] transition-colors text-left group"
              >
                <div className="w-6 h-6 rounded bg-bd-green/10 border border-bd-green/20 flex items-center justify-center shrink-0">
                  <Icon className="h-3 w-3 text-bd-green" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[11px] text-white truncate ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? link.labelBn : link.label}
                  </p>
                </div>
                <span className="text-[10px] text-gray-600 shrink-0">{link.count.toLocaleString()}</span>
              </button>
            )
          })}
        </div>
      </GlassCard>
    </div>
  )
}
