import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, Users, Sparkles } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { DiagnosisBadge } from '@/components/ui/badge'
import { useApi } from '@/hooks/useApi'

export default function StudentList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [diagnosisFilter, setDiagnosisFilter] = useState('')
  const { data: students, loading } = useApi('/students')

  const filtered = (students || []).filter(s => {
    const nameMatch = `${s.first_name} ${s.last_name}`.toLowerCase().includes(search.toLowerCase())
    const diagMatch = !diagnosisFilter || s.diagnoses.includes(diagnosisFilter)
    return nameMatch && diagMatch
  })

  const allDiagnoses = [...new Set((students || []).flatMap(s => s.diagnoses).filter(Boolean))]

  return (
    <div className="space-y-8">
      <div className="animate-card-enter">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Students</h1>
        <p className="text-[15px] text-muted-foreground mt-1">Year 3, Class 3C — Riverside International School</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap animate-card-enter animate-stagger-1">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-1.5 items-center">
          <Filter className="h-4 w-4 text-muted-foreground mr-1" />
          <button
            onClick={() => setDiagnosisFilter('')}
            className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-all duration-200 ${!diagnosisFilter ? 'bg-primary text-white shadow-warm-sm' : 'bg-card text-muted-foreground border border-border/50 hover:border-primary/30 hover:text-foreground'}`}
          >
            All
          </button>
          {allDiagnoses.map(d => (
            <button
              key={d}
              onClick={() => setDiagnosisFilter(diagnosisFilter === d ? '' : d)}
              className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-all duration-200 ${diagnosisFilter === d ? 'bg-primary text-white shadow-warm-sm' : 'bg-card text-muted-foreground border border-border/50 hover:border-primary/30 hover:text-foreground'}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Student Grid */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-40 skeleton rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((student, i) => (
            <Card
              key={student.id}
              className={`group cursor-pointer transition-lift hover:shadow-warm-md hover:border-primary/20 animate-card-enter animate-stagger-${Math.min(i + 1, 6)}`}
              onClick={() => navigate(`/students/${student.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground text-[15px] tracking-[-0.01em]">
                      {student.first_name} {student.last_name}
                    </h3>
                    <p className="text-[12px] text-muted-foreground mt-0.5 font-medium">
                      Year {student.year_level} | {student.class_group}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-primary/8 flex items-center justify-center text-[13px] font-bold text-primary transition-transform duration-200 group-hover:scale-105">
                    {student.first_name[0]}{student.last_name[0]}
                  </div>
                </div>

                {student.diagnoses.length > 0 && (
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    {student.diagnoses.map(d => (
                      <DiagnosisBadge key={d} diagnosis={d} />
                    ))}
                  </div>
                )}

                {student.effective_strategies.length > 0 && (
                  <div className="flex items-center gap-1.5 mt-3 text-[11px] text-muted-foreground font-medium">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    {student.effective_strategies.length} known strategies
                  </div>
                )}

                {student.notes && (
                  <p className="text-[11px] text-muted-foreground/80 mt-2 line-clamp-2 leading-relaxed">
                    {student.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16">
          <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <Users className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
          </div>
          <p className="text-sm font-medium text-muted-foreground">No students match your search</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Try adjusting your filters</p>
        </div>
      )}
    </div>
  )
}
