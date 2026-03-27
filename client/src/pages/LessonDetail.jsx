import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, BookOpen, Users, ClipboardCheck, Code2, Sparkles, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge, EngagementBadge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useApi } from '@/hooks/useApi'
import { useState } from 'react'

function StudentAssessmentCard({ entry }) {
  const [expanded, setExpanded] = useState(false)
  const colors = { high: 'bg-emerald-400', medium: 'bg-amber-400', low: 'bg-orange-400', concern: 'bg-rose-400' }
  const color = colors[entry.engagement_prediction] || 'bg-muted'

  return (
    <Card className="cursor-pointer hover:shadow-warm-sm transition-all duration-200" onClick={() => setExpanded(!expanded)}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`h-4 w-4 rounded-full ${color} shrink-0`} />
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-foreground truncate">{entry.student_name}</p>
            {!expanded && (
              <p className="text-[11px] text-muted-foreground truncate">{entry.predicted_experience || entry.likely_experience}</p>
            )}
          </div>
          <EngagementBadge level={entry.engagement_prediction} />
        </div>
        {expanded && (
          <div className="mt-3 space-y-2 text-[11px] animate-page-enter">
            <p className="text-foreground leading-relaxed">{entry.predicted_experience || entry.likely_experience}</p>
            {entry.evidence && <div><p className="font-semibold text-muted-foreground">Evidence:</p><p className="text-muted-foreground">{entry.evidence}</p></div>}
            {entry.what_worked && <div><p className="font-semibold text-emerald-700">What worked:</p><p className="text-emerald-600">{entry.what_worked}</p></div>}
            {entry.potential_challenges && <div><p className="font-semibold text-amber-700">Challenges:</p><p className="text-amber-600">{entry.potential_challenges}</p></div>}
            {entry.suggestions && entry.suggestions.length > 0 && (
              <div><p className="font-semibold text-primary">Suggestions:</p><ul className="list-disc ml-4 text-muted-foreground">{entry.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function LessonDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: lesson, loading } = useApi(`/lessons/${id}`)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 skeleton rounded-xl" />
          <div className="space-y-2"><div className="h-6 w-64 skeleton rounded-lg" /><div className="h-4 w-44 skeleton rounded-lg" /></div>
        </div>
        <div className="h-96 skeleton rounded-2xl" />
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="text-center py-16">
        <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
          <BookOpen className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Lesson not found</p>
      </div>
    )
  }

  const review = lesson.lesson_review || {}

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 animate-card-enter">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">{lesson.subject} — {lesson.teacher_name}</h1>
          <p className="text-muted-foreground mt-0.5 text-[13px] font-medium">
            {lesson.date} {lesson.period_or_time ? `| ${lesson.period_or_time}` : ''} | Year {lesson.year_level}, {lesson.class_group}
          </p>
        </div>
        {lesson.inclusivity_score != null && (
          <div className="text-center">
            <div className={`inline-flex items-center justify-center h-12 w-12 rounded-2xl border-2 ${
              lesson.inclusivity_score >= 0.8 ? 'border-emerald-200 bg-emerald-50' :
              lesson.inclusivity_score >= 0.6 ? 'border-amber-200 bg-amber-50' : 'border-rose-200 bg-rose-50'
            }`}>
              <span className={`text-sm font-bold ${
                lesson.inclusivity_score >= 0.8 ? 'text-emerald-700' :
                lesson.inclusivity_score >= 0.6 ? 'text-amber-700' : 'text-rose-700'
              }`}>{Math.round(lesson.inclusivity_score * 100)}%</span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">Inclusivity</p>
          </div>
        )}
      </div>

      <Tabs defaultValue="summary">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="summary"><BookOpen className="h-3.5 w-3.5 mr-1.5" /> Summary</TabsTrigger>
          <TabsTrigger value="students"><Users className="h-3.5 w-3.5 mr-1.5" /> Students ({lesson.student_entries?.length || 0})</TabsTrigger>
          <TabsTrigger value="review"><ClipboardCheck className="h-3.5 w-3.5 mr-1.5" /> Lesson Review</TabsTrigger>
          {lesson.raw_transcript && <TabsTrigger value="transcript"><Code2 className="h-3.5 w-3.5 mr-1.5" /> Transcript</TabsTrigger>}
        </TabsList>

        <TabsContent value="summary">
          <div className="space-y-4">
            {lesson.ai_summary && (
              <Card>
                <CardHeader><CardTitle className="text-[13px]">Lesson Summary</CardTitle></CardHeader>
                <CardContent><p className="text-[13px] text-foreground leading-relaxed">{lesson.ai_summary}</p></CardContent>
              </Card>
            )}
            {lesson.topics_covered.length > 0 && (
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-[13px]">Topics Covered</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex gap-2 flex-wrap">{lesson.topics_covered.map((t, i) => <Badge key={i} variant="secondary">{t}</Badge>)}</div>
                </CardContent>
              </Card>
            )}
            {lesson.curriculum_outcomes_addressed.length > 0 && (
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-[13px]">Curriculum Outcomes</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex gap-2 flex-wrap">
                    {lesson.curriculum_outcomes_addressed.map((code, i) => (
                      <Badge key={i} variant="outline" className="font-mono text-[10px]">{code}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            {lesson.differentiation_notes && (
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-[13px]">Differentiation</CardTitle></CardHeader>
                <CardContent><p className="text-[13px] text-foreground leading-relaxed">{lesson.differentiation_notes}</p></CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="students">
          <div className="space-y-3">
            {(lesson.student_entries || []).filter(e => e.was_mentioned).map((entry, i) => (
              <Card key={i} className={`animate-card-enter animate-stagger-${Math.min(i + 1, 6)}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-foreground text-[13px]">{entry.first_name} {entry.last_name}</h4>
                      {entry.diagnoses?.map(d => <Badge key={d} variant="secondary" className="text-[10px]">{d}</Badge>)}
                    </div>
                    {entry.engagement_prediction && <EngagementBadge level={entry.engagement_prediction} />}
                  </div>
                  {entry.activities && <p className="text-[12px] text-foreground leading-relaxed">{entry.activities}</p>}
                  {entry.engagement_notes && <p className="text-[11px] text-muted-foreground mt-1.5">{entry.engagement_notes}</p>}
                  {entry.strategies_used && (
                    <p className="text-[11px] text-muted-foreground mt-1.5">
                      <strong>Strategies:</strong> {entry.strategies_used}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="review">
          {review.per_student ? (
            <div className="space-y-6">
              {review.inclusivity_score != null && (
                <div className="text-center py-6">
                  <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl border-4 border-primary/15 bg-primary/5 mb-3">
                    <span className="text-2xl font-bold text-primary">{Math.round(review.inclusivity_score * 100)}%</span>
                  </div>
                  <p className="text-[13px] font-semibold text-foreground">Lesson Inclusivity Score</p>
                  <p className="text-[12px] text-muted-foreground mt-1 max-w-md mx-auto">
                    {review.inclusivity_score >= 0.8 ? 'Great lesson — well suited to diverse learners' :
                     review.inclusivity_score >= 0.6 ? 'Good lesson — here are some ideas to make it even better' :
                     'Some students may have found this lesson challenging'}
                  </p>
                </div>
              )}

              {review.strengths?.length > 0 && (
                <Card className="border-emerald-200/40 bg-emerald-50/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[13px] text-emerald-800 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" strokeWidth={1.8} /> What Went Well
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5">
                      {review.strengths.map((s, i) => (
                        <li key={i} className="text-[12px] text-emerald-700 flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" />{s}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <div>
                <h4 className="font-semibold text-foreground mb-3 text-[13px]">Per-Student Assessment</h4>
                <div className="grid gap-3 md:grid-cols-2">
                  {review.per_student.map((entry, i) => <StudentAssessmentCard key={i} entry={entry} />)}
                </div>
              </div>

              {review.suggestions?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground mb-3 text-[13px]">Suggestions</h4>
                  <div className="space-y-2.5">
                    {review.suggestions.map((s, i) => (
                      <Card key={i} className={s.priority === 'high' ? 'border-amber-200/60 bg-amber-50/20' : ''}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-1">
                            <p className="text-[12px] font-medium text-foreground">{s.suggestion}</p>
                            <Badge variant={s.priority === 'high' ? 'destructive' : 'secondary'} className="ml-2 shrink-0">{s.priority}</Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground">{s.rationale}</p>
                          {s.affected_students && <div className="flex gap-1 mt-2">{s.affected_students.map((n, j) => <span key={j} className="text-[10px] bg-muted px-2 py-0.5 rounded-lg font-medium">{n}</span>)}</div>}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {review.invisible_students?.length > 0 && (
                <Card className="border-amber-200/40 bg-amber-50/20">
                  <CardContent className="p-5">
                    <p className="text-[13px] font-semibold text-amber-800 mb-1">Students not individually mentioned</p>
                    <p className="text-[11px] text-amber-700 mb-3 leading-relaxed">Consider checking in with them individually next lesson.</p>
                    <div className="flex gap-1.5 flex-wrap">{review.invisible_students.map((n, i) => <span key={i} className="text-[11px] bg-amber-100/80 text-amber-800 px-2.5 py-1 rounded-xl font-medium">{n}</span>)}</div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <p className="text-[13px] text-muted-foreground p-4">No lesson review data available for this lesson.</p>
          )}
        </TabsContent>

        {lesson.raw_transcript && (
          <TabsContent value="transcript">
            <Card>
              <CardContent className="p-5">
                <pre className="text-[12px] text-foreground whitespace-pre-wrap font-[inherit] leading-[1.75] max-h-[600px] overflow-y-auto">
                  {lesson.raw_transcript}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
