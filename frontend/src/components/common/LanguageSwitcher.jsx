import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/uiStore'

export function LanguageSwitcher({ className = '' }) {
  const { i18n } = useTranslation()
  const { setLanguage } = useUIStore()
  const current = i18n.language

  const toggle = (lang) => {
    i18n.changeLanguage(lang)
    setLanguage(lang)
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-white/15 bg-white/[0.04] overflow-hidden',
        className
      )}
      role="group"
      aria-label="Language switcher"
    >
      <button
        onClick={() => toggle('bn')}
        aria-pressed={current === 'bn'}
        className={cn(
          'px-3 py-1.5 text-xs font-bengali transition-all duration-150',
          current === 'bn'
            ? 'bg-bd-green text-white font-semibold'
            : 'text-gray-400 hover:text-white hover:bg-white/[0.06]'
        )}
      >
        বাংলা
      </button>
      <span className="text-gray-600 text-[10px] select-none" aria-hidden="true">|</span>
      <button
        onClick={() => toggle('en')}
        aria-pressed={current === 'en'}
        className={cn(
          'px-3 py-1.5 text-xs transition-all duration-150',
          current === 'en'
            ? 'bg-bd-green text-white font-semibold'
            : 'text-gray-400 hover:text-white hover:bg-white/[0.06]'
        )}
      >
        English
      </button>
    </div>
  )
}
