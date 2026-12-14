import { Plus, History, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ministries } from '@/pages/Dashboard/data/ministries'

const ALL_MINISTRY = { id: 'all', name: 'All Ministries', nameBn: 'সব মন্ত্রণালয়', acronym: 'ALL' }
const MINISTRY_OPTIONS = [ALL_MINISTRY, ...ministries]

const CATEGORIES = [
  { id: 'all',       en: 'All Categories',       bn: 'সব বিভাগ' },
  { id: 'acts',      en: 'Acts & Laws',           bn: 'আইন ও বিধি' },
  { id: 'circulars', en: 'Circulars',             bn: 'পরিপত্র' },
  { id: 'gazettes',  en: 'Gazette Notifications', bn: 'গেজেট বিজ্ঞপ্তি' },
  { id: 'policies',  en: 'Policy Documents',      bn: 'নীতি দলিল' },
  { id: 'rules',     en: 'Rules & Regulations',   bn: 'নিয়মাবলী' },
]

const SELECT_STYLE = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.10)',
  color: 'rgba(255,255,255,0.72)',
}

function Selector({ value, onChange, options, isBn }) {
  return (
    <div className="relative inline-flex items-center">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="appearance-none pl-3 pr-7 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-white/20"
        style={SELECT_STYLE}
      >
        {options.map(opt => (
          <option key={opt.id} value={opt.id} style={{ background: '#0B1628', color: '#E5E7EB' }}>
            {isBn ? opt.bn : opt.en}
          </option>
        ))}
      </select>
      <ChevronDown
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none"
        style={{ color: 'rgba(255,255,255,0.35)' }}
        aria-hidden="true"
      />
    </div>
  )
}

export function ChatHeader({
  selectedMinistry,
  onMinistryChange,
  selectedCategory,
  onCategoryChange,
  onNewConversation,
  turnCount,
}) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  const ministryOptions = MINISTRY_OPTIONS.map(m => ({
    id: m.id,
    en: m.name,
    bn: m.nameBn ?? m.name,
  }))

  return (
    <div
      className="shrink-0 px-4 lg:px-6 py-2.5 flex items-center gap-2.5 flex-wrap"
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(6,13,26,0.70)',
        backdropFilter: 'blur(12px)',
        minHeight: '50px',
      }}
    >
      {/* Title + turn counter */}
      <div className="flex items-center gap-2 mr-1 shrink-0">
        <span className={`font-semibold text-white/78 text-[13px] ${isBn ? 'font-bengali' : ''}`}>
          {isBn ? 'নীতি প্রশ্নোত্তর' : 'Policy Q&A'}
        </span>
        {turnCount > 0 && (
          <span
            className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
            style={{
              background: 'rgba(0,106,78,0.18)',
              color: '#4ADE80',
              border: '1px solid rgba(0,106,78,0.28)',
            }}
          >
            {turnCount} {isBn ? 'প্রশ্ন' : turnCount === 1 ? 'question' : 'questions'}
          </span>
        )}
      </div>

      {/* Ministry filter */}
      <Selector
        value={selectedMinistry}
        onChange={onMinistryChange}
        options={ministryOptions}
        isBn={isBn}
      />

      {/* Category filter */}
      <Selector
        value={selectedCategory}
        onChange={onCategoryChange}
        options={CATEGORIES}
        isBn={isBn}
      />

      <div className="flex-1" />

      {/* History — placeholder */}
      <button
        type="button"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
          color: 'rgba(255,255,255,0.38)',
        }}
        title={isBn ? 'কথোপকথনের ইতিহাস' : 'Conversation history'}
        disabled
      >
        <History className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">{isBn ? 'ইতিহাস' : 'History'}</span>
      </button>

      {/* New conversation */}
      <button
        type="button"
        onClick={onNewConversation}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-150"
        style={{
          background: 'rgba(0,106,78,0.20)',
          border: '1px solid rgba(0,106,78,0.35)',
          color: '#4ADE80',
        }}
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        {isBn ? 'নতুন' : 'New'}
      </button>
    </div>
  )
}
