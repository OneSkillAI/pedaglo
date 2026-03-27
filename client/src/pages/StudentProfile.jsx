import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Brain, Zap, Clock, FileText, BookOpen, Sparkles } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DiagnosisBadge, EngagementBadge } from '@/components/ui/badge'
import WhatWorksPanel from '@/components/students/WhatWorksPanel'
import { useApi } from '@/hooks/useApi'

function LearningPreferences({ prefs }) {
  if (!prefs || Object.keys(prefs).length === 0) return null

  const modalities = [
    { key: 'visual', label: 'Visual', color: 'bg-sky-400' },
    { key: 'auditory', label: 'Auditory', color: 'bg-emerald-400' },
    { key: 'kinesthetic', label: 'Kinesthetic', color: 'bg-amber-400' },
    { key: 'reading_writing', label: 'Reading/Writing', color: 'bg-violet-400' },
  ]

  const active = modalities.filter(m => prefs[m.key])
  const respondTo = prefs.responds_to || []

  return (
    <Card className="animate-card-enter animate-stagger-3">
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px] flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-violet-50 flex items-center justify-center">
            <Brain className="h-3.5 w-3.5 text-violet-500" strokeWidth={1.8} />
          </div>
          Learning Preferences
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3.5">
        {active.length > 0 && (
          <div className="flex gap-2.5 flex-wrap">
            {active.map(m => (
              <div key={m.key} className="flex items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5">
                <div className={`h-2 w-2 rounded-full ${m.color}`} />
                <span className="text-[12px] font-medium text-foreground">{m.label}</span>
              </div>
            ))}
          </div>
        )}
        {respondTo.length > 0 && (
          <div>
            <p className="text-[11px] font-medium text-muted-foreground mb-2 uppercase tracking-[0.04em]">Responds well to</p>
            <div className="flex flex-wrap gap-1.5">
              {respondTo.map((r, i) => (
                <span key={i} className="inline-flex rounded-lg bg-primary/5 border border-primary/10 px-2.5 py-1 text-[11px] font-medium text-foreground">
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}
        {prefs.best_time && (
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Best time: <span className="font-medium text-foreground">{prefs.best_time}</span></span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function EngagementPatterns({ patterns }) {
  if (!patterns || Object.keys(patterns).length === 0) return null

  return (
    <Card className="animate-card-enter animate-stagger-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px] flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-amber-50 flex items-center justify-center">
            <Zap className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.8} />
          </div>
          Engagement Patterns
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3.5">
        {patterns.motivators && (
          <div>
            <p className="text-[11px] font-medium text-muted-foreground mb-2 uppercase tracking-[0.04em]">Motivators</p>
            <div className="flex flex-wrap gap-1.5">
              {patterns.motivators.map((m, i) => (
                <span key={i} className="inline-flex rounded-lg bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  {m}
                </span>
              ))}
            </div>
          </div>
        )}
        {patterns.struggles_with && (
          <div>
            <p className="text-[11px] font-medium text-muted-foreground mb-2 uppercase tracking-[0.04em]">Finds challenging</p>
            <div className="flex flex-wrap gap-1.5">
              {patterns.struggles_with.map((s, i) => (
                <span key={i} className="inline-flex rounded-lg bg-amber-50 border border-amber-200/60 px-2.5 py-1 text-[11px] font-medium text-amber-700">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
        {patterns.triggers && (
          <div>
            <p className="text-[11px] font-medium text-muted-foreground mb-2 uppercase tracking-[0.04em]">Be aware of</p>
            <div className="flex flex-wrap gap-1.5">
              {patterns.triggers.map((t, i) => (
                <span key={i} className="inline-flex rounded-lg bg-rose-50 border border-rose-200/60 px-2.5 py-1 text-[11px] font-medium text-rose-700">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ActivityHistory({ entries }) {
  if (!entries || entries.length === 0) {
    return (
      <Card className="animate-card-enter animate-stagger-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-[13px] flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center">
              <BookOpen className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.8} />
            </div>
            Activity History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[12px] text-muted-foreground">No lesson data recorded yet.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="animate-card-enter animate-stagger-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px] flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center">
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.8} />
          </div>
          Activity History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2.5">
          {entries.map((entry, i) => (
            <div key={i} className="rounded-xl border border-border/40 p-3.5 hover:bg-primary/[0.02] hover:border-primary/20 transition-all duration-200">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-[12px] font-semibold text-foreground">{entry.subject}</span>
                  <span className="text-[11px] text-muted-foreground">| {entry.teacher_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  {entry.engagement_prediction && (
                    <EngagementBadge level={entry.engagement_prediction} />
                  )}
                  <span className="text-[11px] text-muted-foreground">{entry.date}</span>
                </div>
              </div>
              {entry.activities && (
                <p className="text-[12px] text-foreground leading-relaxed">{entry.activities}</p>
              )}
              {entry.strategies_used && (
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  <span className="font-semibold">Strategies:</span> {entry.strategies_used}
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function MemoryFileViewer({ content }) {
  if (!content) return null

  return (
    <Card className="animate-card-enter animate-stagger-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px] flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText className="h-3.5 w-3.5 text-primary" strokeWidth={1.8} />
          </div>
          Teacher Notes & Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-xl bg-muted/40 border border-border/30 p-5 max-h-96 overflow-y-auto">
          <pre className="text-[12px] text-foreground whitespace-pre-wrap font-[inherit] leading-[1.75]">
            {content}
          </pre>
        </div>
      </CardContent>
    </Card>
  )
}

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: student, loading } = useApi(`/students/${id}`)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 skeleton rounded-xl" />
          <div className="space-y-2">
            <div className="h-6 w-48 skeleton rounded-lg" />
            <div className="h-4 w-32 skeleton rounded-lg" />
          </div>
        </div>
        <div className="h-44 skeleton rounded-2xl" />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-48 skeleton rounded-2xl" />
          <div className="h-48 skeleton rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="text-center py-16">
        <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Student not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back button & header */}
      <div className="flex items-center gap-4 animate-card-enter">
        <Button variant="ghost" size="icon" onClick={() => navigate('/students')} className="rounded-xl">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-lg font-bold text-primary tracking-tight">
          {student.first_name[0]}{student.last_name[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
            {student.first_name} {student.last_name}
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[13px] text-muted-foreground font-medium">Year {student.year_level} | {student.class_group}</span>
            {student.diagnoses.map(d => (
              <DiagnosisBadge key={d} diagnosis={d} />
            ))}
          </div>
        </div>
      </div>

      {/* Accommodations note */}
      {student.accommodations && (
        <div className="rounded-2xl bg-sky-50/50 border border-sky-200/40 p-5 animate-card-enter animate-stagger-1">
          <p className="text-[11px] font-semibold text-sky-800 mb-1 uppercase tracking-[0.04em]">Formal Accommodations</p>
          <p className="text-[13px] text-sky-700 leading-relaxed">{student.accommodations}</p>
        </div>
      )}

      {/* WHAT WORKS — the star of the show */}
      <div className="animate-card-enter animate-stagger-2">
        <WhatWorksPanel strategies={student.effective_strategies} memoryFile={student.memory_file} />
      </div>

      {/* Two-column layout */}
      <div className="grid gap-5 md:grid-cols-2">
        <LearningPreferences prefs={student.learning_preferences} />
        <EngagementPatterns patterns={student.engagement_patterns} />
      </div>

      {/* Engagement Timeline */}
      {student.lesson_entries && student.lesson_entries.length > 0 && (
        <Card className="animate-card-enter animate-stagger-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-[13px] flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.8} />
              </div>
              Engagement Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-1.5 flex-wrap">
              {student.lesson_entries.map((entry, i) => {
                const colors = {
                  high: 'bg-emerald-400',
                  medium: 'bg-amber-400',
                  low: 'bg-orange-400',
                  concern: 'bg-rose-400',
                }
                return (
                  <div key={i} className="group relative">
                    <div className={`h-8 w-8 rounded-lg ${colors[entry.engagement_prediction] || 'bg-muted'} transition-transform duration-200 group-hover:scale-110`} />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                      <div className="bg-foreground text-white text-[10px] rounded-xl px-3 py-1.5 whitespace-nowrap shadow-warm-lg">
                        {entry.subject} — {entry.date}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-4 mt-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-emerald-400" /> High</span>
              <span className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-amber-400" /> Medium</span>
              <span className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-orange-400" /> Low</span>
              <span className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-rose-400" /> Concern</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Activity History */}
      <ActivityHistory entries={student.lesson_entries} />

      {/* Teacher Notes / Memory File */}
      <MemoryFileViewer content={student.memory_file} />

      {/* Quick notes */}
      {student.notes && (
        <Card className="animate-card-enter animate-stagger-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-[13px]">Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[13px] text-foreground leading-relaxed">{student.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
