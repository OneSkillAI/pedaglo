import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Eye, Lightbulb, UsersRound } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge, DiagnosisBadge, EngagementBadge } from '@/components/ui/badge'
import { Select, Label } from '@/components/ui/input'
import { useApi } from '@/hooks/useApi'

function ClassOverview({ data }) {
  const stats = [
    { label: 'Students', value: data.total_students, color: 'text-foreground' },
    { label: 'Lessons Processed', value: data.total_lessons, color: 'text-primary' },
    { label: 'Curriculum Coverage', value: `${data.curriculum_coverage.percentage}%`, color: 'text-emerald-600' },
    { label: 'Reports Finalised', value: data.reports.finalised, sublabel: `/${data.reports.draft + data.reports.reviewed + data.reports.finalised}`, color: 'text-foreground' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <Card key={s.label} className={`animate-card-enter animate-stagger-${i + 1}`}>
          <CardContent className="pt-6 text-center">
            <p className={`text-3xl font-bold ${s.color}`}>
              {s.value}
              {s.sublabel && <span className="text-sm font-normal text-muted-foreground">{s.sublabel}</span>}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1 font-medium">{s.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function InvisibleStudentsAlert({ students }) {
  const navigate = useNavigate()
  if (!students || students.length === 0) return null

  return (
    <Card className="border-2 border-amber-200/60 bg-amber-50/30 animate-card-enter animate-stagger-5">
      <CardContent className="py-5">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-xl bg-amber-100/80 flex items-center justify-center shrink-0">
            <Eye className="h-4.5 w-4.5 text-amber-600" strokeWidth={1.8} />
          </div>
          <div className="flex-1">
            <p className="text-[13px] font-semibold text-amber-900">
              These students may benefit from more direct engagement
            </p>
            <p className="text-[11px] text-amber-700 mt-0.5 leading-relaxed">
              They haven't been individually mentioned in recent lessons.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {students.map(s => (
                <button
                  key={s.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 border border-amber-200/60 px-3 py-1.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100/80 transition-all duration-200"
                  onClick={() => navigate(`/students/${s.id}`)}
                >
                  {s.first_name} {s.last_name}
                  {s.last_mentioned ? (
                    <span className="text-amber-600/80">Last: {s.last_mentioned}</span>
                  ) : (
                    <span className="text-amber-600/80">Never mentioned</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function StudentEngagementGrid({ students, sortBy, onSortChange }) {
  const navigate = useNavigate()

  const engagementColors = {
    high: 'bg-emerald-400',
    medium: 'bg-amber-400',
    low: 'bg-orange-400',
    concern: 'bg-rose-400',
  }

  const sorted = [...students].sort((a, b) => {
    if (sortBy === 'engagement') return (b.avg_engagement || 0) - (a.avg_engagement || 0)
    if (sortBy === 'mentions') return b.mention_count - a.mention_count
    if (sortBy === 'last_mentioned') {
      if (!a.last_mentioned) return 1
      if (!b.last_mentioned) return -1
      return b.last_mentioned.localeCompare(a.last_mentioned)
    }
    return a.last_name.localeCompare(b.last_name)
  })

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[13px] flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center">
              <Users className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.8} />
            </div>
            Student Engagement
          </CardTitle>
          <Select value={sortBy} onChange={e => onSortChange(e.target.value)} className="w-44 text-[12px]">
            <option value="name">Sort by Name</option>
            <option value="engagement">Sort by Engagement</option>
            <option value="mentions">Sort by Mentions</option>
            <option value="last_mentioned">Sort by Last Mentioned</option>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2.5 md:grid-cols-2">
          {sorted.map(student => (
            <div
              key={student.id}
              className="flex items-center gap-3 p-3.5 rounded-xl border border-border/40 hover:shadow-warm-sm hover:border-primary/20 transition-all duration-200 cursor-pointer"
              onClick={() => navigate(`/students/${student.id}`)}
            >
              <div className={`h-10 w-10 rounded-xl ${engagementColors[student.avg_engagement_label] || 'bg-muted'} flex items-center justify-center shrink-0`}>
                <span className="text-white text-[11px] font-bold">
                  {student.avg_engagement ? student.avg_engagement.toFixed(1) : '—'}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-foreground truncate">
                    {student.first_name} {student.last_name}
                  </span>
                  {student.diagnoses?.map(d => (
                    <DiagnosisBadge key={d} diagnosis={d} />
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground font-medium">
                  <span>Mentioned {student.mention_count}x</span>
                  {student.last_mentioned ? (
                    <span>Last: {student.last_mentioned}</span>
                  ) : (
                    <span className="text-amber-600">Never mentioned</span>
                  )}
                </div>
              </div>

              {student.avg_engagement_label && (
                <EngagementBadge level={student.avg_engagement_label} />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function CommonStrategies({ strategies }) {
  if (!strategies || strategies.length === 0) return null

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px] flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-amber-50 flex items-center justify-center">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.8} />
          </div>
          Common Strategies Used
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {strategies.map((s, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50/50 border border-amber-200/40 px-3 py-1.5 text-[11px] font-medium text-amber-800"
            >
              <span>{s.strategy}</span>
              <span className="inline-flex items-center justify-center h-[18px] min-w-[18px] rounded-full bg-amber-200/50 text-amber-800 text-[10px] font-bold">
                {s.count}x
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default function ClassInsights() {
  const [classGroup, setClassGroup] = useState('3C')
  const [sortBy, setSortBy] = useState('name')

  const { data, loading } = useApi(`/classes/${classGroup}/insights`, [classGroup])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 skeleton rounded-lg w-48" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 skeleton rounded-2xl" />)}
        </div>
        <div className="h-64 skeleton rounded-2xl" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-16">
        <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
          <UsersRound className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-medium text-muted-foreground">No class data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-card-enter">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Class Insights</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Overview of student engagement, curriculum coverage, and teaching strategies for your class
          </p>
        </div>
        <div>
          <Label className="text-[11px] text-muted-foreground">Class</Label>
          <Select value={classGroup} onChange={e => setClassGroup(e.target.value)} className="w-28 mt-1">
            <option value="3C">3C</option>
            <option value="3A">3A</option>
            <option value="3B">3B</option>
          </Select>
        </div>
      </div>

      <ClassOverview data={data} />
      <InvisibleStudentsAlert students={data.invisible_students} />
      <StudentEngagementGrid students={data.students} sortBy={sortBy} onSortChange={setSortBy} />
      <CommonStrategies strategies={data.common_strategies} />
    </div>
  )
}
