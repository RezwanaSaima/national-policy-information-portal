import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const SUGGESTIONS = [
  {
    en: 'What is the minimum wage for garment workers in Bangladesh?',
    bn: 'বাংলাদেশে পোশাক শ্রমিকদের ন্যূনতম মজুরি কত?',
    ministryEn: 'Labour & Employment',
    ministryBn: 'শ্রম ও কর্মসংস্থান',
    accent: '#C8A84B',
  },
  {
    en: 'What does the National Education Policy 2010 cover?',
    bn: 'জাতীয় শিক্ষানীতি ২০১০-এ কী অন্তর্ভুক্ত?',
    ministryEn: 'Education',
    ministryBn: 'শিক্ষা',
    accent: '#006A4E',
  },
  {
    en: 'What vaccines are included in the national immunisation programme?',
    bn: 'জাতীয় টিকাদান কর্মসূচিতে কোন টিকা অন্তর্ভুক্ত?',
    ministryEn: 'Health & Family Welfare',
    ministryBn: 'স্বাস্থ্য ও পরিবার কল্যাণ',
    accent: '#0066CC',
  },
  {
    en: 'How does one apply for environmental clearance for a factory?',
    bn: 'কারখানার পরিবেশগত ছাড়পত্র কিভাবে পাওয়া যায়?',
    ministryEn: 'Environment & Forest',
    ministryBn: 'পরিবেশ ও বন',
    accent: '#16865A',
  },
]

export function EmptyState({ onSuggest }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center min-h-full px-4 py-14"
    >
      {/* Shapla emblem */}
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: 'rgba(0,106,78,0.10)', border: '1px solid rgba(0,106,78,0.20)' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
          {[0,45,90,135,180,225,270,315].map(deg => (
            <ellipse key={deg} cx="20" cy="20" rx="3.8" ry="9" fill="#006A4E" opacity="0.72"
              transform={`rotate(${deg} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="5" fill="#C8A84B" />
        </svg>
      </div>

      <h2
        className={cn('font-bold text-white text-center mb-2', isBn ? 'font-bengali' : '')}
        style={{ fontSize: isBn ? '20px' : '22px', lineHeight: isBn ? 1.5 : 1.3 }}
      >
        {isBn ? 'আপনার নীতি প্রশ্ন করুন' : 'Ask Your Policy Question'}
      </h2>

      <p
        className={cn('text-white/42 text-center mb-8', isBn ? 'font-bengali' : '')}
        style={{ fontSize: isBn ? '13px' : '14px', lineHeight: isBn ? 1.90 : 1.65, maxWidth: '420px' }}
      >
        {isBn
          ? 'ছয়টি প্রধান মন্ত্রণালয় থেকে সরকারি আইন, নীতিমালা এবং বিধিমালা সম্পর্কে প্রশ্ন করুন।'
          : 'Search through official government acts, policies, and regulations from six key ministries.'}
      </p>

      {/* Ministry coverage row */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {['Labour', 'Education', 'Health', 'Environment', 'Agriculture', 'Finance'].map(m => (
          <span
            key={m}
            className="text-[10px] font-medium px-2.5 py-1 rounded-full"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.40)',
            }}
          >
            {m}
          </span>
        ))}
      </div>

      {/* Suggested questions */}
      <div className="w-full" style={{ maxWidth: '660px' }}>
        <p
          className="text-[9px] font-semibold tracking-widest uppercase mb-3 text-center"
          style={{ color: 'rgba(255,255,255,0.28)' }}
        >
          {isBn ? 'প্রস্তাবিত প্রশ্ন' : 'Try a question'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SUGGESTIONS.map((s, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.06, duration: 0.3 }}
              type="button"
              onClick={() => onSuggest?.(isBn ? s.bn : s.en)}
              className={cn(
                'group text-left p-3.5 rounded-xl border transition-all duration-150',
                'hover:border-white/12',
                isBn ? 'font-bengali' : '',
              )}
              style={{
                background: 'rgba(8,18,34,0.55)',
                border: '1px solid rgba(255,255,255,0.07)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className="shrink-0 w-1 rounded-full mt-1"
                  style={{ background: s.accent, height: '16px' }}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <p
                    className="text-white/65 group-hover:text-white/85 leading-snug transition-colors line-clamp-2"
                    style={{ fontSize: isBn ? '12px' : '12.5px', lineHeight: isBn ? 1.78 : 1.52 }}
                  >
                    {isBn ? s.bn : s.en}
                  </p>
                  <span
                    className="mt-2 inline-block text-[9px] font-semibold tracking-wider uppercase"
                    style={{ color: s.accent, opacity: 0.75 }}
                  >
                    {isBn ? s.ministryBn : s.ministryEn}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
