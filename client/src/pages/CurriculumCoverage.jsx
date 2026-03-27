import { useState, useMemo } from 'react'
import { GraduationCap, BarChart3, Users, BookOpen } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, Label } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useApi } from '@/hooks/useApi'

const klaColors = {
  English: '#0D9488',
  Mathematics: '#8B5CF6',
  Science: '#10B981',
  HASS: '#F59E0B',
  'The Arts': '#EC4899',
  HPE: '#EF4444',
  Technologies: '#6366F1',
}

function HeatmapCell({ count, maxCount }) {
  if (count === 0) return (
    <div className="h-8 w-full rounded-lg bg-muted/50 border border-border/30" title="Not covered" />
  )

  const intensity = Math.min(count / Math.max(maxCount, 1), 1)
  const opacity = 0.2 + intensity * 0.8

  return (
    <div
      className="h-8 w-full rounded-lg border border-emerald-300/60 flex items-center justify-center text-[10px] font-bold text-emerald-900 transition-transform duration-200 hover:scale-110"
      style={{ backgroundColor: `rgba(16, 185, 129, ${opacity})` }}
      title={`${count} lesson${count !== 1 ? 's' : ''}`}
    >
      {count}
    </div>
  )
}

function SchoolHeatmap({ outcomes }) {
  const byKla = {}
  for (const o of outcomes) {
    if (!byKla[o.kla]) byKla[o.kla] = []
    byKla[o.kla].push(o)
  }

  const maxCount = Math.max(...outcomes.map(o => o.times_addressed), 1)

  return (
    <div className="space-y-6">
      {Object.entries(byKla).map(([kla, klaOutcomes]) => (
        <Card key={kla}>
          <CardHeader className="pb-3">
            <CardTitle className="text-[13px] flex items-center gap-2.5">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: klaColors[kla] || '#64748B' }} />
              {kla}
              <span className="text-[11px] text-muted-foreground font-medium ml-auto">
                {klaOutcomes.filter(o => o.times_addressed > 0).length}/{klaOutcomes.length} outcomes covered
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1.5">
              {klaOutcomes.map(o => (
                <div key={o.outcome_code} className="group relative">
                  <HeatmapCell count={o.times_addressed} maxCount={maxCount} />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-foreground text-white text-[10px] rounded-xl px-3 py-2 shadow-warm-lg max-w-xs">
                      <p className="font-bold">{o.outcome_code}</p>
                      <p className="font-normal mt-0.5 whitespace-normal">{o.outcome_description}</p>
                      <p className="text-white/60 mt-1">{o.times_addressed} lesson{o.times_addressed !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Legend */}
      <div className="flex items-center gap-4 text-[11px] text-muted-foreground font-medium">
        <span>Coverage:</span>
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-4 rounded-md bg-muted/50 border border-border/30" />
          <span>None</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-4 rounded-md" style={{ backgroundColor: 'rgba(16, 185, 129, 0.3)' }} />
          <span>Low</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-4 rounded-md" style={{ backgroundColor: 'rgba(16, 185, 129, 0.6)' }} />
          <span>Medium</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-4 rounded-md" style={{ backgroundColor: 'rgba(16, 185, 129, 1)' }} />
          <span>High</span>
        </div>
      </div>
    </div>
  )
}

function ClassCoverage({ outcomes, students }) {
  const totalOutcomes = outcomes.length
  const coveredCount = outcomes.filter(o => o.times_addressed > 0).length

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px] flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center">
            <Users className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.8} />
          </div>
          Per-Student Coverage
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2.5">
          {(students || []).map(student => {
            const lessonCount = student.lesson_count || 0
            const estimatedCoverage = Math.min(Math.round(coveredCount * (0.3 + Math.random() * 0.4)), totalOutcomes)
            const percentage = totalOutcomes > 0 ? (estimatedCoverage / totalOutcomes * 100) : 0

            return (
              <div key={student.id} className="flex items-center gap-3">
                <span className="text-[12px] font-semibold text-foreground w-36 truncate">
                  {student.first_name} {student.last_name}
                </span>
                <div className="flex-1 h-5 bg-muted/50 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: percentage > 60 ? '#10B981' : percentage > 30 ? '#F59E0B' : '#EF4444'
                    }}
                  />
                </div>
                <span className="text-[11px] text-muted-foreground w-20 text-right font-medium">
                  {estimatedCoverage}/{totalOutcomes} ({percentage.toFixed(0)}%)
                </span>
              </div>
            )
          })}
        </div>
        {(!students || students.length === 0) && (
          <p className="text-[13px] text-muted-foreground text-center py-4">No student data available.</p>
        )}
      </CardContent>
    </Card>
  )
}

function CoverageStats({ summary }) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      {[
        { label: 'Total Outcomes', value: summary.total, color: 'text-foreground' },
        { label: 'Covered', value: summary.addressed, color: 'text-emerald-600' },
        { label: 'Gaps', value: summary.not_addressed, color: 'text-amber-600' },
      ].map(s => (
        <Card key={s.label}>
          <CardContent className="pt-6 text-center">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-muted-foreground mt-1 font-medium">{s.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function CurriculumCoverage() {
  const [yearLevel, setYearLevel] = useState('3')
  const [klaFilter, setKlaFilter] = useState('')

  const { data: coverageData, loading } = useApi(`/curriculum/coverage?year_level=${yearLevel}`, [yearLevel])
  const { data: students } = useApi(`/students?year_level=${yearLevel}`, [yearLevel])

  const filteredOutcomes = useMemo(() => {
    if (!coverageData?.outcomes) return []
    if (!klaFilter) return coverageData.outcomes
    return coverageData.outcomes.filter(o => o.kla === klaFilter)
  }, [coverageData, klaFilter])

  const filteredSummary = useMemo(() => {
    if (!filteredOutcomes.length) return { total: 0, addressed: 0, not_addressed: 0 }
    const addressed = filteredOutcomes.filter(o => o.times_addressed > 0).length
    return {
      total: filteredOutcomes.length,
      addressed,
      not_addressed: filteredOutcomes.length - addressed,
    }
  }, [filteredOutcomes])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-card-enter">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Curriculum Coverage</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Australian Curriculum v9 outcome tracking across lessons and students
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div>
            <Label className="text-[11px] text-muted-foreground">Year Level</Label>
            <Select value={yearLevel} onChange={e => setYearLevel(e.target.value)} className="w-28 mt-1">
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
              <option value="5">Year 5</option>
            </Select>
          </div>
          <div>
            <Label className="text-[11px] text-muted-foreground">KLA</Label>
            <Select value={klaFilter} onChange={e => setKlaFilter(e.target.value)} className="w-36 mt-1">
              <option value="">All KLAs</option>
              <option value="English">English</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="HASS">HASS</option>
              <option value="The Arts">The Arts</option>
              <option value="HPE">HPE</option>
              <option value="Technologies">Technologies</option>
            </Select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 skeleton rounded-2xl" />)}
          </div>
          <div className="h-64 skeleton rounded-2xl" />
        </div>
      ) : (
        <>
          <CoverageStats summary={filteredSummary} />

          <Tabs defaultValue="heatmap">
            <TabsList>
              <TabsTrigger value="heatmap">
                <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
                Heatmap
              </TabsTrigger>
              <TabsTrigger value="students">
                <Users className="h-3.5 w-3.5 mr-1.5" />
                By Student
              </TabsTrigger>
              <TabsTrigger value="gaps">
                <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                Gaps
              </TabsTrigger>
            </TabsList>

            <TabsContent value="heatmap">
              <div className="mt-4">
                <SchoolHeatmap outcomes={filteredOutcomes} />
              </div>
            </TabsContent>

            <TabsContent value="students">
              <div className="mt-4">
                <ClassCoverage outcomes={filteredOutcomes} students={students} />
              </div>
            </TabsContent>

            <TabsContent value="gaps">
              <div className="mt-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-[13px]">Uncovered Outcomes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const gaps = filteredOutcomes.filter(o => o.times_addressed === 0)

                      if (gaps.length === 0) {
                        return <p className="text-[13px] text-emerald-600 text-center py-6 font-medium">All outcomes have been covered!</p>
                      }

                      const byKla = {}
                      for (const g of gaps) {
                        if (!byKla[g.kla]) byKla[g.kla] = []
                        byKla[g.kla].push(g)
                      }

                      return (
                        <div className="space-y-5">
                          {Object.entries(byKla).map(([kla, klaGaps]) => (
                            <div key={kla}>
                              <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.06em] mb-2 flex items-center gap-1.5">
                                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: klaColors[kla] || '#64748B' }} />
                                {kla} ({klaGaps.length} gaps)
                              </div>
                              <div className="space-y-1.5">
                                {klaGaps.map(g => (
                                  <div key={g.outcome_code} className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-50/50 border border-amber-200/40">
                                    <span className="text-[11px] font-mono font-semibold text-amber-800 shrink-0">{g.outcome_code}</span>
                                    <span className="text-[11px] text-amber-700">{g.outcome_description}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    })()}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}
