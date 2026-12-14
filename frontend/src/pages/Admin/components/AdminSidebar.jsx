import { NavLink } from 'react-router-dom'
import {
  Building2, Globe, FileText,
  Rss, Zap, XCircle,
  GitBranch, Activity, ClipboardList,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const SECTIONS = [
  {
    group: 'Management',
    items: [
      { to: '/admin/ministries',  icon: Building2,     label: 'Ministries' },
      { to: '/admin/sources',     icon: Globe,         label: 'Official Sources' },
      { to: '/admin/documents',   icon: FileText,      label: 'Documents' },
    ],
  },
  {
    group: 'Pipeline',
    items: [
      { to: '/admin/crawlers',    icon: Rss,           label: 'Crawlers' },
      { to: '/admin/ingestion',   icon: Zap,           label: 'Ingestion' },
      { to: '/admin/failed-jobs', icon: XCircle,       label: 'Failed Jobs' },
    ],
  },
  {
    group: 'System',
    items: [
      { to: '/admin/versions',    icon: GitBranch,     label: 'Versions' },
      { to: '/admin/health',      icon: Activity,      label: 'System Health' },
      { to: '/admin/audit-logs',  icon: ClipboardList, label: 'Audit Logs' },
    ],
  },
]

function SideLink({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-150 group',
          isActive
            ? 'bg-bd-green/15 text-bd-green border border-bd-green/20'
            : 'text-gray-500 hover:text-white hover:bg-white/[0.05] border border-transparent'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-bd-green' : 'text-gray-600 group-hover:text-gray-300')} />
          {label}
        </>
      )}
    </NavLink>
  )
}

export function AdminSidebar() {
  return (
    <aside className="w-48 shrink-0 flex flex-col border-r border-white/[0.07] bg-[#0a0f1a]">
      <nav className="flex-1 px-2 py-3 space-y-4 overflow-y-auto scrollbar-hide">
        {SECTIONS.map(({ group, items }) => (
          <div key={group}>
            <p className="px-3 mb-1.5 text-[9px] font-bold text-gray-700 uppercase tracking-widest">
              {group}
            </p>
            <div className="space-y-0.5">
              {items.map((item) => (
                <SideLink key={item.to} {...item} />
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  )
}
