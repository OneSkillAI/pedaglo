import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, FileText, ClipboardList, GraduationCap, Lightbulb, Brain, Settings, UsersRound, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

const mainNav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students', icon: Users, label: 'Students' },
  { to: '/classes', icon: UsersRound, label: 'Classes' },
  { to: '/process', icon: FileText, label: 'Process Transcript' },
  { to: '/reports', icon: ClipboardList, label: 'Reports' },
  { to: '/curriculum', icon: GraduationCap, label: 'Curriculum' },
  { to: '/strategies', icon: Lightbulb, label: 'Strategies' },
]

const adminNav = [
  { to: '/auto-research', icon: Brain, label: 'Auto-Research' },
  { to: '/admin', icon: Settings, label: 'Settings' },
]

function NavItem({ item, collapsed }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) => cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
        isActive
          ? 'bg-primary/8 text-primary shadow-warm-sm'
          : 'text-muted-foreground hover:bg-primary/4 hover:text-foreground',
        collapsed && 'justify-center px-2',
      )}
      end={item.to === '/'}
      title={collapsed ? item.label : undefined}
    >
      <item.icon className={cn('h-[18px] w-[18px] shrink-0', collapsed && 'h-5 w-5')} strokeWidth={1.8} />
      {!collapsed && <span>{item.label}</span>}
    </NavLink>
  )
}

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={cn(
      'fixed left-0 top-0 z-40 h-dvh border-r border-sidebar-border bg-sidebar transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col',
      collapsed ? 'w-[68px]' : 'w-[260px]'
    )}>
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-sidebar-border px-4">
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-teal-600 flex items-center justify-center shadow-warm-sm">
              <Sparkles className="h-4 w-4 text-white" strokeWidth={2} />
            </div>
            <span className="text-lg font-semibold tracking-[-0.02em] text-foreground">Pedaglo</span>
          </div>
        ) : (
          <div className="mx-auto h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-teal-600 flex items-center justify-center shadow-warm-sm">
            <Sparkles className="h-4 w-4 text-white" strokeWidth={2} />
          </div>
        )}
      </div>

      {/* Main navigation */}
      <nav className="flex-1 px-2.5 py-4 space-y-0.5 overflow-y-auto">
        {mainNav.map(item => <NavItem key={item.to} item={item} collapsed={collapsed} />)}

        {/* Divider */}
        <div className="my-4 mx-2 border-t border-sidebar-border" />

        {!collapsed && (
          <p className="px-3 pb-1 text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-[0.1em]">Admin</p>
        )}

        {adminNav.map(item => <NavItem key={item.to} item={item} collapsed={collapsed} />)}
      </nav>

      {/* Collapse toggle + branding */}
      <div className="border-t border-sidebar-border">
        {!collapsed && (
          <div className="px-4 py-2.5">
            <p className="text-[10px] text-muted-foreground/50 font-medium">Powered by Pedaglo</p>
          </div>
        )}
        <button
          onClick={onToggle}
          className="flex h-11 w-full items-center justify-center text-muted-foreground/50 hover:text-foreground hover:bg-primary/4 transition-all duration-200"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  )
}
