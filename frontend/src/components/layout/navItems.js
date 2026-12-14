/**
 * Navigation item definitions — single source of truth.
 * Both AppSidebar and MobileNavigation import from here.
 * Add/remove/reorder here; nothing else needs changing.
 */
import {
  LayoutDashboard,
  Search,
  Mic,
  Building2,
  FileText,
  Scale,
  ScrollText,
  Newspaper,
  Bookmark,
  History,
  HelpCircle,
  Settings,
} from 'lucide-react'

/** Main navigation — shown prominently in sidebar and drawer */
export const PRIMARY_NAV = [
  { to: '/',           icon: LayoutDashboard, labelKey: 'nav.dashboard',  end: true  },
  { to: '/search',     icon: Search,          labelKey: 'nav.search'              },
  { to: '/voice',      icon: Mic,             labelKey: 'nav.voice'               },
  { to: '/ministries', icon: Building2,       labelKey: 'nav.ministries'          },
  { to: '/documents',  icon: FileText,        labelKey: 'nav.documents'           },
  { to: '/acts',       icon: Scale,           labelKey: 'nav.acts'                },
  { to: '/circulars',  icon: ScrollText,      labelKey: 'nav.circulars'           },
  { to: '/gazettes',   icon: Newspaper,       labelKey: 'nav.gazettes'            },
]

/** Secondary / utility navigation — shown at the bottom */
export const SECONDARY_NAV = [
  { to: '/bookmarks', icon: Bookmark,   labelKey: 'nav.bookmarks' },
  { to: '/history',   icon: History,    labelKey: 'nav.history'   },
  { to: '/help',      icon: HelpCircle, labelKey: 'nav.help'      },
  { to: '/admin',     icon: Settings,   labelKey: 'nav.admin'     },
]
