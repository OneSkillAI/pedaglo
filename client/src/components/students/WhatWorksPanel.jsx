import { Lightbulb, Target, Heart, BookOpen, Sparkles } from 'lucide-react'

const categoryConfig = {
  'Focus & Attention': { icon: Target, color: 'text-amber-700', bg: 'bg-amber-100/60' },
  'Engagement': { icon: Sparkles, color: 'text-amber-700', bg: 'bg-amber-100/60' },
  'Social': { icon: Heart, color: 'text-amber-700', bg: 'bg-amber-100/60' },
  'Academic': { icon: BookOpen, color: 'text-amber-700', bg: 'bg-amber-100/60' },
}

function categoriseStrategy(strategy) {
  const text = (typeof strategy === 'string' ? strategy : strategy.strategy).toLowerCase()
  if (text.includes('timer') || text.includes('focus') || text.includes('movement') || text.includes('break') || text.includes('fidget') || text.includes('attention') || text.includes('seating') || text.includes('chunked') || text.includes('instruction')) return 'Focus & Attention'
  if (text.includes('leadership') || text.includes('interest') || text.includes('motivat') || text.includes('engage') || text.includes('active') || text.includes('hands-on') || text.includes('schedule') || text.includes('routine')) return 'Engagement'
  if (text.includes('pair') || text.includes('group') || text.includes('social') || text.includes('peer') || text.includes('partner') || text.includes('verbal') || text.includes('communication') || text.includes('redirection') || text.includes('private')) return 'Social'
  return 'Academic'
}

export default function WhatWorksPanel({ strategies, memoryFile }) {
  if (!strategies || strategies.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-amber-200/60 bg-gradient-to-br from-amber-50/60 to-orange-50/30 p-8 text-center">
        <div className="h-12 w-12 rounded-2xl bg-amber-100/60 flex items-center justify-center mx-auto mb-3">
          <Lightbulb className="h-6 w-6 text-amber-400" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-medium text-amber-800/70">No strategies recorded yet</p>
        <p className="text-xs text-amber-700/50 mt-1">Process lesson transcripts to start building this student's profile</p>
      </div>
    )
  }

  // Group by category
  const grouped = {}
  for (const s of strategies) {
    const category = categoriseStrategy(s)
    if (!grouped[category]) grouped[category] = []
    grouped[category].push(s)
  }

  return (
    <div className="rounded-2xl border-l-4 border-l-whatworks-accent border border-whatworks-border/60 bg-gradient-to-br from-whatworks via-amber-50/30 to-orange-50/20 p-6 shadow-warm animate-card-enter">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="h-9 w-9 rounded-xl bg-amber-100/80 flex items-center justify-center">
          <Lightbulb className="h-5 w-5 text-amber-600" strokeWidth={1.8} />
        </div>
        <div>
          <h3 className="font-bold text-amber-900 tracking-[-0.01em]">What Works</h3>
          <p className="text-[11px] text-amber-700/60 font-medium">Evidence-based strategies for this student</p>
        </div>
        <span className="text-[11px] text-amber-700 bg-amber-100/80 px-2.5 py-1 rounded-full font-semibold ml-auto">
          {strategies.length} strategies
        </span>
      </div>

      {/* Category Groups */}
      <div className="space-y-5">
        {Object.entries(grouped).map(([category, items]) => {
          const config = categoryConfig[category] || categoryConfig['Academic']
          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2.5">
                <div className={`h-5 w-5 rounded-md ${config.bg} flex items-center justify-center`}>
                  <config.icon className={`h-3 w-3 ${config.color}`} strokeWidth={2} />
                </div>
                <span className="text-[11px] font-semibold text-amber-800/70 uppercase tracking-[0.06em]">{category}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((s, i) => {
                  const text = typeof s === 'string' ? s : s.strategy
                  const count = typeof s === 'object' ? s.evidence_count : null
                  const source = typeof s === 'object' ? s.source : null
                  return (
                    <div
                      key={i}
                      className={`group relative inline-flex items-center gap-1.5 rounded-xl bg-white/70 border border-amber-200/40 px-3 py-2 text-[12px] text-amber-900 hover:bg-white hover:shadow-warm-sm hover:border-amber-200/60 transition-all duration-200 animate-card-enter animate-stagger-${Math.min(i + 1, 6)}`}
                    >
                      <span className="font-medium">{text}</span>
                      {count && (
                        <span className="inline-flex items-center justify-center h-[18px] min-w-[18px] rounded-full bg-amber-200/50 text-amber-800 text-[10px] font-bold">
                          {count}x
                        </span>
                      )}
                      {source && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                          <div className="bg-foreground text-white text-[10px] rounded-xl px-3 py-1.5 whitespace-nowrap shadow-warm-lg">
                            {source}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
