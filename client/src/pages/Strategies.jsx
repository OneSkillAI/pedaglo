import { useState } from 'react'
import { Lightbulb, Search, Plus, ThumbsUp, X, Award, Pencil, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input, Select, Label, Textarea } from '@/components/ui/input'
import { useApi, apiFetch } from '@/hooks/useApi'
import { useToast } from '@/components/ui/toast'

const categoryConfig = {
  ADHD: { color: 'border-violet-200/60 bg-violet-50 text-violet-700' },
  ASD: { color: 'border-sky-200/60 bg-sky-50 text-sky-700' },
  Dyslexia: { color: 'border-teal-200/60 bg-teal-50 text-teal-700' },
  Anxiety: { color: 'border-amber-200/60 bg-amber-50 text-amber-700' },
  Gifted: { color: 'border-yellow-200/60 bg-yellow-50 text-yellow-700' },
  'Selective Mutism': { color: 'border-rose-200/60 bg-rose-50 text-rose-700' },
  General: { color: 'border-border/60 bg-muted/50 text-muted-foreground' },
}

const allCategories = ['ADHD', 'ASD', 'Dyslexia', 'Anxiety', 'Gifted', 'Selective Mutism', 'General']
const filterCategories = ['All', ...allCategories]

function CategoryCheckboxes({ selected, onChange }) {
  const toggle = (cat) => {
    onChange(
      selected.includes(cat)
        ? selected.filter(c => c !== cat)
        : [...selected, cat]
    )
  }

  return (
    <div className="flex flex-wrap gap-2 mt-1.5">
      {allCategories.map(cat => {
        const config = categoryConfig[cat] || categoryConfig.General
        const active = selected.includes(cat)
        return (
          <button
            key={cat}
            type="button"
            className={`inline-flex items-center rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-all duration-150 ${
              active
                ? config.color + ' ring-2 ring-offset-1 ring-primary/20'
                : 'border-border/40 bg-muted/30 text-muted-foreground opacity-50 hover:opacity-80'
            }`}
            onClick={() => toggle(cat)}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}

function StrategyCard({ strategy, onConfirm, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const cats = strategy.categories || []
  const isTop = strategy.evidence_count >= 8

  return (
    <Card className={`transition-all duration-200 hover:shadow-warm-md ${isTop ? 'border-2 border-amber-300/60 bg-amber-50/20' : ''}`}>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-2 flex-wrap">
              {cats.map(cat => {
                const config = categoryConfig[cat] || categoryConfig.General
                return (
                  <span key={cat} className={`inline-flex items-center rounded-xl border px-2.5 py-0.5 text-[11px] font-semibold ${config.color}`}>
                    {cat}
                  </span>
                )
              })}
              {isTop && (
                <span className="inline-flex items-center gap-1 rounded-xl border border-amber-300/60 bg-amber-100/80 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  <Award className="h-3 w-3" /> Top Strategy
                </span>
              )}
              <span className="inline-flex items-center rounded-xl bg-primary/8 px-2 py-0.5 text-[10px] font-semibold text-primary">
                Observed {strategy.evidence_count}x
              </span>
            </div>

            <p className="text-[13px] font-medium text-foreground">{strategy.strategy}</p>

            <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
              {strategy.source_teachers?.length > 0 && (
                <span>Teachers: {strategy.source_teachers.join(', ')}</span>
              )}
              {strategy.source_students?.length > 0 && (
                <span>Students: {strategy.source_students.join(', ')}</span>
              )}
            </div>

            {strategy.example_context && (
              <>
                <button
                  className="text-[11px] text-primary hover:underline mt-2 font-medium"
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? 'Hide context' : 'Show context'}
                </button>
                {expanded && (
                  <p className="text-[11px] text-muted-foreground mt-1.5 p-3 rounded-xl bg-muted/40 border border-border/30 leading-relaxed">
                    {strategy.example_context}
                  </p>
                )}
              </>
            )}

            {/* Edit / Delete actions */}
            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border/30">
              <button
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors"
                onClick={() => onEdit(strategy)}
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              {confirmingDelete ? (
                <span className="inline-flex items-center gap-1.5 text-[11px]">
                  <span className="text-rose-600 font-medium">Delete?</span>
                  <button
                    className="font-semibold text-rose-600 hover:underline"
                    onClick={() => { onDelete(strategy.id); setConfirmingDelete(false) }}
                  >
                    Yes
                  </button>
                  <button
                    className="font-medium text-muted-foreground hover:underline"
                    onClick={() => setConfirmingDelete(false)}
                  >
                    No
                  </button>
                </span>
              ) : (
                <button
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-rose-600 transition-colors"
                  onClick={() => setConfirmingDelete(true)}
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              )}
            </div>
          </div>

          <button
            className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl border border-border/50 hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200 shrink-0"
            onClick={() => onConfirm(strategy.id)}
          >
            <ThumbsUp className="h-4 w-4 text-emerald-600" />
            <span className="text-[10px] font-bold text-emerald-700">{strategy.teacher_confirmations}</span>
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

function StrategyFormModal({ title, submitLabel, initialCategories = ['General'], initialStrategy = '', initialContext = '', onClose, onSubmit }) {
  const [selectedCats, setSelectedCats] = useState(initialCategories)
  const [strategyText, setStrategyText] = useState(initialStrategy)
  const [context, setContext] = useState(initialContext)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!strategyText.trim() || selectedCats.length === 0) return
    setSubmitting(true)
    try {
      await onSubmit({ categories: selectedCats, strategy: strategyText, example_context: context })
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-card rounded-2xl shadow-warm-lg w-full max-w-lg border border-border/50" style={{ animation: 'fadeInUp 0.3s ease both' }}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/50">
          <h2 className="text-lg font-bold tracking-[-0.01em]">{title}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <Label>Categories</Label>
            <CategoryCheckboxes selected={selectedCats} onChange={setSelectedCats} />
            {selectedCats.length === 0 && (
              <p className="text-[11px] text-rose-500 mt-1">Select at least one category</p>
            )}
          </div>
          <div>
            <Label>Strategy</Label>
            <Input value={strategyText} onChange={e => setStrategyText(e.target.value)} placeholder="e.g. Visual timers for task focus" className="mt-1.5" />
          </div>
          <div>
            <Label>Context / Example (optional)</Label>
            <Textarea value={context} onChange={e => setContext(e.target.value)} placeholder="When and how have you used this strategy?" className="mt-1.5" rows={3} />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border/50 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!strategyText.trim() || selectedCats.length === 0 || submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function Strategies() {
  const { toast } = useToast()
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('evidence')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState(null)

  const queryParams = [
    activeCategory !== 'All' && `category=${encodeURIComponent(activeCategory)}`,
    search && `search=${encodeURIComponent(search)}`,
    `sort=${sort}`,
  ].filter(Boolean).join('&')

  const { data: strategies, loading, refetch } = useApi(`/strategies?${queryParams}`, [activeCategory, search, sort])

  const handleConfirm = async (id) => {
    await apiFetch(`/strategies/${id}/confirm`, { method: 'POST' })
    toast('Strategy confirmed')
    refetch()
  }

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/strategies/${id}`, { method: 'DELETE' })
      toast('Strategy removed')
      refetch()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-card-enter">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Teaching Strategies</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Evidence-based strategies from across the school. Confirm strategies you've used successfully.
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Strategy
        </Button>
      </div>

      {/* Category filter pills */}
      <div className="flex gap-1.5 flex-wrap animate-card-enter animate-stagger-1">
        {filterCategories.map(cat => (
          <button
            key={cat}
            className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold border transition-all duration-200 ${
              activeCategory === cat
                ? 'bg-primary text-white border-primary shadow-warm-sm'
                : 'bg-card text-muted-foreground border-border/50 hover:border-primary/30 hover:text-foreground'
            }`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
            {cat !== 'All' && strategies && activeCategory === 'All' && (
              <span className="ml-1 opacity-60">
                ({(strategies || []).filter(s => (s.categories || []).includes(cat)).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search + Sort */}
      <div className="flex items-center gap-3 animate-card-enter animate-stagger-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search strategies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={sort} onChange={e => setSort(e.target.value)} className="w-44">
          <option value="evidence">Most Evidence</option>
          <option value="confirmed">Most Confirmed</option>
          <option value="recent">Most Recent</option>
        </Select>
      </div>

      {/* Strategy cards */}
      {loading ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 skeleton rounded-2xl" />)}
        </div>
      ) : !strategies || strategies.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="h-7 w-7 text-amber-400" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No strategies found</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Try a different filter or add one</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {strategies.map(s => (
            <StrategyCard key={s.id} strategy={s} onConfirm={handleConfirm} onEdit={setEditing} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {showAdd && (
        <StrategyFormModal
          title="Add Strategy"
          submitLabel="Add Strategy"
          onClose={() => setShowAdd(false)}
          onSubmit={async (data) => {
            await apiFetch('/strategies', { method: 'POST', body: JSON.stringify(data) })
            setShowAdd(false)
            toast('Strategy added')
            refetch()
          }}
        />
      )}

      {editing && (
        <StrategyFormModal
          key={editing.id}
          title="Edit Strategy"
          submitLabel="Save Changes"
          initialCategories={editing.categories || ['General']}
          initialStrategy={editing.strategy}
          initialContext={editing.example_context || ''}
          onClose={() => setEditing(null)}
          onSubmit={async (data) => {
            await apiFetch(`/strategies/${editing.id}`, { method: 'PATCH', body: JSON.stringify(data) })
            setEditing(null)
            toast('Strategy updated')
            refetch()
          }}
        />
      )}
    </div>
  )
}
