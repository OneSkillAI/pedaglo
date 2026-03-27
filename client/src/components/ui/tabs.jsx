import { useState, createContext, useContext } from 'react'
import { cn } from '@/lib/utils'

const TabsContext = createContext()

export function Tabs({ defaultValue, value, onValueChange, children, className }) {
  const [activeTab, setActiveTab] = useState(defaultValue)
  const current = value ?? activeTab
  const onChange = onValueChange ?? setActiveTab

  return (
    <TabsContext.Provider value={{ value: current, onChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({ className, children }) {
  return (
    <div className={cn('inline-flex h-11 items-center justify-center rounded-xl bg-muted/80 p-1 text-muted-foreground gap-0.5', className)}>
      {children}
    </div>
  )
}

export function TabsTrigger({ value, className, children }) {
  const { value: current, onChange } = useContext(TabsContext)
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-200',
        current === value
          ? 'bg-card text-foreground shadow-warm-sm'
          : 'text-muted-foreground hover:text-foreground hover:bg-card/50',
        className
      )}
      onClick={() => onChange(value)}
    >
      {children}
    </button>
  )
}

export function TabsContent({ value, className, children }) {
  const { value: current } = useContext(TabsContext)
  if (current !== value) return null
  return <div className={cn('mt-4 animate-page-enter', className)}>{children}</div>
}
