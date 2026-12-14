import { motion } from 'motion/react'
import { ScrollText, ShieldCheck, Building2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const TRUST_POINTS = [
  {
    id: 'sources',
    Icon:        ScrollText,
    accentColor: '#006A4E',
    titleEn:    'Official Government Sources',
    titleBn:    'সরকারি আনুষ্ঠানিক উৎস',
    bodyEn:     'Every answer is grounded in official publications: gazette notifications, ministry circulars, acts of parliament, and policy documents from the Government of Bangladesh.',
    bodyBn:     'প্রতিটি উত্তর সরকারি প্রকাশনায় ভিত্তি করে: গেজেট বিজ্ঞপ্তি, মন্ত্রণালয়ের পরিপত্র, সংসদীয় আইন এবং বাংলাদেশ সরকারের নীতিমালা।',
  },
  {
    id: 'verified',
    Icon:        ShieldCheck,
    accentColor: '#C8A84B',
    titleEn:    'Verified & Regularly Updated',
    titleBn:    'যাচাইকৃত ও নিয়মিত হালনাগাদ',
    bodyEn:     'Source documents are cross-referenced against official government portals, and the database is updated as new policies and amendments are published.',
    bodyBn:     'উৎস নথিগুলি সরকারি পোর্টালের বিপরীতে যাচাই করা হয় এবং নতুন নীতিমালা ও সংশোধন প্রকাশিত হওয়ার সাথে সাথে ডেটাবেস হালনাগাদ করা হয়।',
  },
  {
    id: 'ministries',
    Icon:        Building2,
    accentColor: '#0066CC',
    titleEn:    'Six Key Ministries',
    titleBn:    'ছয়টি প্রধান মন্ত্রণালয়',
    bodyEn:     'Currently covering Labour, Education, Environment, Agriculture, Health & Family Welfare, and Finance — with further ministries planned for inclusion.',
    bodyBn:     'বর্তমানে শ্রম, শিক্ষা, পরিবেশ, কৃষি, স্বাস্থ্য ও পরিবার কল্যাণ, এবং অর্থ মন্ত্রণালয় — পরবর্তীতে আরও মন্ত্রণালয় অন্তর্ভুক্ত করার পরিকল্পনা রয়েছে।',
  },
]

function TrustCard({ point, index }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  const { Icon, accentColor, titleEn, titleBn, bodyEn, bodyBn } = point

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative p-5 rounded-xl border border-white/[0.06] overflow-hidden"
      style={{ background: 'rgba(11,22,40,0.55)' }}
    >
      {/* Subtle accent gradient corner */}
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
        style={{
          background:   `radial-gradient(circle, ${accentColor}0A 0%, transparent 70%)`,
          transform:    'translate(30%, -30%)',
        }}
      />

      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
        style={{
          background: `${accentColor}15`,
          border:     `1px solid ${accentColor}28`,
        }}
        aria-hidden="true"
      >
        <Icon className="w-5 h-5" style={{ color: accentColor }} />
      </div>

      {/* Title */}
      <h3
        className={cn('font-semibold text-white mb-2', isBn ? 'font-bengali' : '')}
        style={{ fontSize: isBn ? '15px' : '15px', lineHeight: isBn ? 1.6 : 1.3 }}
      >
        {isBn ? titleBn : titleEn}
      </h3>

      {/* Body */}
      <p
        className={cn('text-white/50 leading-relaxed', isBn ? 'font-bengali' : '')}
        style={{ fontSize: isBn ? '12px' : '13px', lineHeight: isBn ? 1.85 : 1.65 }}
      >
        {isBn ? bodyBn : bodyEn}
      </p>
    </motion.div>
  )
}

/**
 * Trust / "About this portal" section.
 * Communicates that answers come from official government sources.
 * No "AI" terminology used anywhere — this is an information portal.
 */
export function TrustSection() {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  return (
    <section
      className="rounded-2xl border border-white/[0.06] overflow-hidden"
      style={{ background: 'rgba(6,13,26,0.5)' }}
      aria-labelledby="trust-section-heading"
    >
      {/* Header band */}
      <div
        className="px-5 py-4 border-b border-white/[0.06]"
        style={{
          background: 'linear-gradient(90deg, rgba(0,106,78,0.08) 0%, transparent 100%)',
        }}
      >
        <div className="flex items-center gap-3">
          {/* Shapla emblem */}
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'rgba(0,106,78,0.15)', border: '1px solid rgba(0,106,78,0.25)' }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
              {[0,45,90,135,180,225,270,315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="16" cy="16"
                  rx="3.5" ry="8"
                  fill="#006A4E"
                  opacity="0.8"
                  transform={`rotate(${deg} 16 16)`}
                />
              ))}
              <circle cx="16" cy="16" r="4" fill="#C8A84B" />
            </svg>
          </div>

          <div>
            <p
              id="trust-section-heading"
              className={cn('font-semibold text-white', isBn ? 'font-bengali' : '')}
              style={{ fontSize: '15px' }}
            >
              {isBn ? 'এই পোর্টাল সম্পর্কে' : 'About This Portal'}
            </p>
            <p
              className={cn('text-white/40 mt-0.5', isBn ? 'font-bengali' : '')}
              style={{ fontSize: '12px' }}
            >
              {isBn
                ? 'তথ্যের উৎস ও যাচাইকরণ পদ্ধতি'
                : 'How information is sourced and verified'}
            </p>
          </div>
        </div>
      </div>

      {/* Trust cards grid */}
      <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {TRUST_POINTS.map((point, i) => (
          <TrustCard key={point.id} point={point} index={i} />
        ))}
      </div>

      {/* Footer note */}
      <div
        className="px-5 py-3 border-t border-white/[0.06] flex items-center justify-between"
        style={{ background: 'rgba(255,255,255,0.015)' }}
      >
        <p
          className={cn('text-white/30', isBn ? 'font-bengali' : '')}
          style={{ fontSize: '11px' }}
        >
          {isBn
            ? 'সকল তথ্য সরকারি উৎস থেকে সংগৃহীত এবং নিয়মিত হালনাগাদ করা হয়।'
            : 'All information is sourced from official government publications and regularly updated.'}
        </p>

        {/* BD flag colours strip */}
        <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
          <div className="w-8 h-2 rounded-full bg-bd-green opacity-60" />
          <div className="w-3 h-2 rounded-full bg-bd-red opacity-60" />
        </div>
      </div>
    </section>
  )
}
