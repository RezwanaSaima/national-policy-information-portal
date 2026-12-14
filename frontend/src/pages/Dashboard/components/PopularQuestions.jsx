import { motion } from 'motion/react'
import { ArrowRight, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

/** Mock popular questions — replaced by API data when Phase 2 RAG is complete */
const QUESTIONS = [
  {
    id: 1,
    en:    'What is the minimum wage for garment workers in Bangladesh?',
    bn:    'বাংলাদেশে পোশাক শ্রমিকদের ন্যূনতম মজুরি কত?',
    ministryId: 'mle',
    ministryEn: 'Labour',
    ministryBn: 'শ্রম',
    accentColor: '#C8A84B',
  },
  {
    id: 2,
    en:    'What are the maternity leave provisions under the Bangladesh Labour Act?',
    bn:    'বাংলাদেশ শ্রম আইনে মাতৃত্বকালীন ছুটির বিধান কী?',
    ministryId: 'mle',
    ministryEn: 'Labour',
    ministryBn: 'শ্রম',
    accentColor: '#C8A84B',
  },
  {
    id: 3,
    en:    'What does the National Education Policy 2010 cover?',
    bn:    'জাতীয় শিক্ষানীতি ২০১০-এ কী অন্তর্ভুক্ত?',
    ministryId: 'moe',
    ministryEn: 'Education',
    ministryBn: 'শিক্ষা',
    accentColor: '#006A4E',
  },
  {
    id: 4,
    en:    'How does one apply for environmental clearance for a factory?',
    bn:    'কারখানার জন্য পরিবেশগত ছাড়পত্র কিভাবে পাওয়া যায়?',
    ministryId: 'moef',
    ministryEn: 'Environment',
    ministryBn: 'পরিবেশ',
    accentColor: '#16865A',
  },
  {
    id: 5,
    en:    'What are the terms and conditions for agricultural loans?',
    bn:    'কৃষি ঋণের শর্তাবলী কী?',
    ministryId: 'moa',
    ministryEn: 'Agriculture',
    ministryBn: 'কৃষি',
    accentColor: '#C98A00',
  },
  {
    id: 6,
    en:    'What vaccines are covered under the national immunisation programme?',
    bn:    'জাতীয় টিকাদান কর্মসূচিতে কোন টিকা অন্তর্ভুক্ত?',
    ministryId: 'mohfw',
    ministryEn: 'Health',
    ministryBn: 'স্বাস্থ্য',
    accentColor: '#0066CC',
  },
  {
    id: 7,
    en:    'What is the budget allocation for education in the national budget?',
    bn:    'জাতীয় বাজেটে শিক্ষা খাতে কত বরাদ্দ?',
    ministryId: 'mof',
    ministryEn: 'Finance',
    ministryBn: 'অর্থ',
    accentColor: '#F42A41',
  },
  {
    id: 8,
    en:    'What are the key provisions of the Right to Information Act 2009?',
    bn:    'তথ্য অধিকার আইন ২০০৯-এর মূল বিধানগুলি কী?',
    ministryId: 'mof',
    ministryEn: 'Finance',
    ministryBn: 'অর্থ',
    accentColor: '#F42A41',
  },
]

function QuestionCard({ question, index, onSearch }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  const text        = isBn ? question.bn        : question.en
  const ministryLabel = isBn ? question.ministryBn : question.ministryEn

  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.30, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.12 } }}
      type="button"
      onClick={() => onSearch?.(isBn ? question.bn : question.en)}
      className="group flex items-start gap-3 w-full text-left p-4 rounded-xl border border-white/[0.06] transition-all duration-200 hover:border-white/12"
      style={{ background: 'rgba(11,22,40,0.6)' }}
      aria-label={`Ask: ${text}`}
    >
      {/* Question icon */}
      <HelpCircle
        className="w-4 h-4 shrink-0 mt-0.5 transition-colors duration-150"
        style={{ color: question.accentColor, opacity: 0.7 }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            'text-white/75 group-hover:text-white leading-snug transition-colors duration-150 line-clamp-2',
            isBn ? 'font-bengali' : '',
          )}
          style={{ fontSize: isBn ? '13px' : '13px', lineHeight: isBn ? 1.75 : 1.5 }}
        >
          {text}
        </p>

        {/* Ministry badge */}
        <div className="mt-2 flex items-center gap-2">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
            style={{
              background: `${question.accentColor}18`,
              border:     `1px solid ${question.accentColor}30`,
              color:      question.accentColor,
            }}
          >
            {ministryLabel}
          </span>
        </div>
      </div>

      {/* Arrow */}
      <ArrowRight
        className="w-4 h-4 shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-150 text-white/50"
        aria-hidden="true"
      />
    </motion.button>
  )
}

/**
 * Popular Questions section — compact cards in 2-column grid.
 * Clicking a card fires `onSearch` with the question text pre-filled.
 */
export function PopularQuestions({ onSearch }) {
  const { t, i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  return (
    <section aria-labelledby="popular-questions-heading">
      {/* Section header */}
      <div className="mb-4">
        <p className="section-label mb-1">
          {isBn ? 'জনপ্রিয় প্রশ্ন' : 'Popular Questions'}
        </p>
        <h2
          id="popular-questions-heading"
          className="text-h4 font-semibold text-white"
        >
          {isBn ? 'সচরাচর জিজ্ঞাসিত প্রশ্ন' : 'Frequently Asked Questions'}
        </h2>
      </div>

      {/* 2-column grid on sm+, 1 column on mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {QUESTIONS.map((q, i) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={i}
            onSearch={onSearch}
          />
        ))}
      </div>
    </section>
  )
}
