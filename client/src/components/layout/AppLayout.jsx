import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { cn } from '@/lib/utils'

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-dvh bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <main className={cn(
        'min-h-dvh transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        sidebarCollapsed ? 'ml-[68px]' : 'ml-[260px]'
      )}>
        <div className="mx-auto max-w-7xl px-8 py-8">
          <div className="animate-page-enter">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
