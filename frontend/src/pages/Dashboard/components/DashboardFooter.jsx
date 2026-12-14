import { useTranslation } from 'react-i18next'

export function DashboardFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="shrink-0 border-t border-white/[0.06] bg-navy-950/80 backdrop-blur-sm px-4 py-2">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 max-w-full">
        <p className="text-[10px] text-gray-600 text-center sm:text-left leading-snug">
          {t('portal.footer')}
        </p>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[10px] text-gray-700">© {year} NPIP</span>
          <span className="text-gray-800">|</span>
          <button className="text-[10px] text-gray-600 hover:text-gray-400 transition-colors">
            {t('common.privacyPolicy')}
          </button>
          <span className="text-gray-800">|</span>
          <button className="text-[10px] text-gray-600 hover:text-gray-400 transition-colors">
            {t('common.termsOfUse')}
          </button>
          <span className="text-gray-800">|</span>
          <button className="text-[10px] text-gray-600 hover:text-gray-400 transition-colors">
            {t('common.accessibility')}
          </button>
        </div>
      </div>
    </footer>
  )
}
