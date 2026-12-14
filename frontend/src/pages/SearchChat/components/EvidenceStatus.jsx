import { ShieldCheck, AlertTriangle, Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'

// Variants for rendering on a dark green header (onDark=true) vs light body
const STATUS_CONFIG = {
  supported: {
    Icon: ShieldCheck,
    en: 'Supported',
    bn: 'সমর্থিত',
    enFull: 'Supported by official sources',
    bnFull: 'সরকারি উৎস দ্বারা সমর্থিত',
    light: { bg: 'rgba(0,106,78,0.10)', border: 'rgba(0,106,78,0.22)', color: '#006A4E' },
    dark:  { bg: 'rgba(255,255,255,0.16)', border: 'rgba(255,255,255,0.32)', color: '#FFFFFF' },
  },
  partial: {
    Icon: Info,
    en: 'Partial',
    bn: 'আংশিক',
    enFull: 'Partially supported by official sources',
    bnFull: 'আংশিকভাবে সমর্থিত',
    light: { bg: 'rgba(0,102,204,0.10)', border: 'rgba(0,102,204,0.22)', color: '#0066CC' },
    dark:  { bg: 'rgba(147,197,253,0.22)', border: 'rgba(147,197,253,0.40)', color: '#BFDBFE' },
  },
  insufficient: {
    Icon: AlertTriangle,
    en: 'Unverified',
    bn: 'অযাচাইকৃত',
    enFull: 'Insufficient official evidence — may be inaccurate',
    bnFull: 'অপর্যাপ্ত সরকারি তথ্য — অনির্ভরযোগ্য হতে পারে',
    light: { bg: 'rgba(180,100,0,0.10)', border: 'rgba(180,100,0,0.22)', color: '#B45309' },
    dark:  { bg: 'rgba(252,211,77,0.20)', border: 'rgba(252,211,77,0.38)', color: '#FDE68A' },
  },
}

export function EvidenceStatus({ status, onDark = true }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  const c = STATUS_CONFIG[status] ?? STATUS_CONFIG.insufficient
  const { Icon } = c
  const palette = onDark ? c.dark : c.light
  const label = isBn ? c.bn : c.en
  const ariaLabel = isBn ? c.bnFull : c.enFull

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
      style={{ background: palette.bg, border: `1px solid ${palette.border}`, color: palette.color }}
      role="status"
      title={ariaLabel}
      aria-label={ariaLabel}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  )
}
