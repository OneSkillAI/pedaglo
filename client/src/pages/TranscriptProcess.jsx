import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Loader2, CheckCircle2, Sparkles, AlertCircle, Wand2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea, Select, Label, Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge, DiagnosisBadge, EngagementBadge } from '@/components/ui/badge'
import { useApi, apiFetch } from '@/hooks/useApi'

const processingSteps = [
  'Reading transcript...',
  'Finding student mentions...',
  'Mapping to QLD curriculum...',
  'Analysing differentiation...',
  'Extracting teaching strategies...',
  'Observing engagement patterns...',
  'Identifying effective strategies...',
  'Reviewing lesson for your students...',
]

function ProcessingAnimation({ currentStep }) {
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.02] to-teal-50/30 animate-card-enter">
      <CardContent className="p-10">
        <div className="text-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Wand2 className="h-7 w-7 text-primary animate-breathe" strokeWidth={1.5} />
          </div>
          <h3 className="font-bold text-foreground text-lg tracking-[-0.01em]">Processing Transcript</h3>
          <p className="text-[13px] text-muted-foreground mt-1">This usually takes 15-30 seconds</p>
        </div>
        <div className="space-y-2.5 max-w-md mx-auto">
          {processingSteps.map((step, i) => (
            <div key={i} className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-all duration-300 ${i === currentStep ? 'bg-primary/5' : ''}`}>
              {i < currentStep ? (
                <div className="h-5 w-5 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                </div>
              ) : i === currentStep ? (
                <Loader2 className="h-5 w-5 text-primary shrink-0 animate-spin" />
              ) : (
                <div className="h-5 w-5 rounded-full border-2 border-border/40 shrink-0" />
              )}
              <span className={`text-[13px] font-medium transition-colors duration-200 ${i < currentStep ? 'text-emerald-700' : i === currentStep ? 'text-foreground' : 'text-muted-foreground/40'}`}>
                {step}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function LessonReviewTab({ review }) {
  if (!review || !review.per_student) return <p className="text-[13px] text-muted-foreground">No lesson review data.</p>

  const engagementColors = {
    high: 'bg-emerald-400',
    medium: 'bg-amber-400',
    low: 'bg-orange-400',
    concern: 'bg-rose-400',
  }

  return (
    <div className="space-y-6">
      {/* Inclusivity Score */}
      {review.inclusivity_score != null && (
        <div className="text-center py-6">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl border-4 border-primary/15 bg-primary/5 mb-3">
            <span className="text-2xl font-bold text-primary">{Math.round(review.inclusivity_score * 100)}%</span>
          </div>
          <p className="text-[13px] font-semibold text-foreground">Lesson Inclusivity Score</p>
          <p className="text-[12px] text-muted-foreground mt-1 max-w-md mx-auto">
            {review.inclusivity_score >= 0.8 ? 'Great lesson — well suited to diverse learners' :
             review.inclusivity_score >= 0.6 ? 'Good lesson — here are some ideas to make it even better' :
             'Some students may have found this lesson challenging — see suggestions below'}
          </p>
        </div>
      )}

      {/* Strengths */}
      {review.strengths && review.strengths.length > 0 && (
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
                  <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Per-student traffic lights */}
      <div>
        <h4 className="font-semibold text-foreground mb-3 text-[13px]">Per-Student Assessment</h4>
        <div className="grid gap-3 md:grid-cols-2">
          {review.per_student.map((entry, i) => (
            <StudentAssessmentCard key={i} entry={entry} engagementColors={engagementColors} />
          ))}
        </div>
      </div>

      {/* Suggestions */}
      {review.suggestions && review.suggestions.length > 0 && (
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-[13px]">Suggestions</h4>
          <div className="space-y-2.5">
            {review.suggestions.map((s, i) => (
              <Card key={i} className={s.priority === 'high' ? 'border-amber-200/60 bg-amber-50/20' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <p className="text-[12px] font-medium text-foreground">{s.suggestion}</p>
                    <Badge variant={s.priority === 'high' ? 'destructive' : 'secondary'} className="ml-2 shrink-0">
                      {s.priority}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{s.rationale}</p>
                  {s.affected_students && (
                    <div className="flex gap-1 mt-2">
                      {s.affected_students.map((name, j) => (
                        <span key={j} className="text-[10px] bg-muted px-2 py-0.5 rounded-lg font-medium">{name}</span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Invisible students */}
      {review.invisible_students && review.invisible_students.length > 0 && (
        <Card className="border-amber-200/40 bg-amber-50/20">
          <CardContent className="p-5">
            <p className="text-[13px] font-semibold text-amber-800 mb-1">
              Students not individually mentioned in this lesson
            </p>
            <p className="text-[11px] text-amber-700 mb-3 leading-relaxed">
              These students may have been working independently. Consider checking in with them individually next lesson.
            </p>
            <div className="flex gap-1.5 flex-wrap">
              {review.invisible_students.map((name, i) => (
                <span key={i} className="text-[11px] bg-amber-100/80 text-amber-800 px-2.5 py-1 rounded-xl font-medium">{name}</span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function StudentAssessmentCard({ entry, engagementColors }) {
  const [expanded, setExpanded] = useState(false)
  const color = engagementColors[entry.engagement_prediction] || 'bg-muted'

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
            {entry.evidence && (
              <div>
                <p className="font-semibold text-muted-foreground">Evidence:</p>
                <p className="text-muted-foreground">{entry.evidence}</p>
              </div>
            )}
            {entry.what_worked && (
              <div>
                <p className="font-semibold text-emerald-700">What worked:</p>
                <p className="text-emerald-600">{entry.what_worked}</p>
              </div>
            )}
            {entry.potential_challenges && (
              <div>
                <p className="font-semibold text-amber-700">Potential challenges:</p>
                <p className="text-amber-600">{entry.potential_challenges}</p>
              </div>
            )}
            {entry.suggestions && entry.suggestions.length > 0 && (
              <div>
                <p className="font-semibold text-primary">Suggestions:</p>
                <ul className="list-disc ml-4 text-muted-foreground">
                  {entry.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function TranscriptProcess() {
  const navigate = useNavigate()
  const { data: teachers } = useApi('/teachers')

  const [formData, setFormData] = useState({
    teacher_id: '',
    date: new Date().toISOString().split('T')[0],
    period_or_time: '',
    subject: '',
    year_level: '3',
    class_group: '3C',
    raw_transcript: '',
  })

  const [processing, setProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleProcess = async () => {
    if (!formData.raw_transcript || !formData.teacher_id || !formData.subject) {
      setError('Please fill in the transcript, teacher, and subject.')
      return
    }

    setProcessing(true)
    setError(null)
    setCurrentStep(0)

    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= processingSteps.length - 1) {
          clearInterval(stepInterval)
          return prev
        }
        return prev + 1
      })
    }, 2500)

    try {
      const data = await apiFetch('/transcript/process', {
        method: 'POST',
        body: JSON.stringify(formData),
      })
      clearInterval(stepInterval)
      setCurrentStep(processingSteps.length)
      setResults(data)
    } catch (e) {
      clearInterval(stepInterval)
      setError(e.message)
    } finally {
      setProcessing(false)
    }
  }

  const handleApprove = async () => {
    setSaving(true)
    try {
      const saved = await apiFetch('/transcript/approve', {
        method: 'POST',
        body: JSON.stringify({ ...formData, results }),
      })
      navigate(`/lessons/${saved.lessonId}`)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  // Show results view
  if (results && !results.cached) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between animate-card-enter">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Transcript Results</h1>
            <p className="text-[13px] text-muted-foreground mt-1">Review the AI analysis before saving</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setResults(null); setCurrentStep(0) }}>
              Start Over
            </Button>
            <Button onClick={handleApprove} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
              Approve & Save
            </Button>
          </div>
        </div>

        <Tabs defaultValue="summary">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="students">Students ({results.student_mentions?.length || 0})</TabsTrigger>
            <TabsTrigger value="review">Lesson Review</TabsTrigger>
            <TabsTrigger value="raw">Raw Data</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-[13px]">Lesson Summary</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-[13px] text-foreground leading-relaxed">{results.lesson_summary}</p>
                </CardContent>
              </Card>

              {results.topics_covered && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-[13px]">Topics Covered</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex gap-2 flex-wrap">
                      {results.topics_covered.map((t, i) => (
                        <Badge key={i} variant="secondary">{t}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {results.curriculum_outcomes && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-[13px]">Curriculum Outcomes</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {results.curriculum_outcomes.map((o, i) => (
                        <div key={i} className="flex items-start gap-2 text-[12px]">
                          <Badge variant="outline" className="shrink-0 font-mono text-[10px]">{o.code}</Badge>
                          <span className="text-foreground">{o.description}</span>
                          <Badge variant={o.confidence === 'high' ? 'default' : 'secondary'} className="ml-auto shrink-0">
                            {o.confidence}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {results.differentiation_notes && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-[13px]">Differentiation Notes</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-[13px] text-foreground leading-relaxed">{results.differentiation_notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="students">
            <div className="space-y-3">
              {(results.student_mentions || []).map((mention, i) => (
                <Card key={i} className={`animate-card-enter animate-stagger-${Math.min(i + 1, 6)}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-foreground text-[13px]">{mention.student_name}</h4>
                      <Badge variant={mention.sentiment === 'positive' ? 'engagement_high' : mention.sentiment === 'concern' ? 'engagement_concern' : 'secondary'}>
                        {mention.sentiment}
                      </Badge>
                    </div>
                    {mention.activities && <p className="text-[12px] text-foreground mb-1"><strong>Activities:</strong> {mention.activities}</p>}
                    {mention.engagement && <p className="text-[12px] text-muted-foreground mb-1"><strong>Engagement:</strong> {mention.engagement}</p>}
                    {mention.strategies_used && <p className="text-[12px] text-muted-foreground mb-1"><strong>Strategies:</strong> {mention.strategies_used}</p>}
                    {mention.effective_strategy_flag && mention.strategy_detail && (
                      <div className="mt-2 rounded-xl bg-emerald-50 border border-emerald-200/60 p-2.5">
                        <p className="text-[11px] text-emerald-800"><Sparkles className="h-3 w-3 inline mr-1" /> Effective strategy: {mention.strategy_detail}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="review">
            <LessonReviewTab review={results.lesson_review} />
          </TabsContent>

          <TabsContent value="raw">
            <Card>
              <CardContent className="p-5">
                <pre className="text-[11px] text-foreground bg-muted/50 rounded-xl p-5 overflow-auto max-h-96 font-mono leading-relaxed">
                  {JSON.stringify(results, null, 2)}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // Show cached/error fallback
  if (results && results.cached) {
    return (
      <div className="space-y-6 animate-card-enter">
        <Card className="border-amber-200/40 bg-amber-50/20">
          <CardContent className="p-8 text-center">
            <div className="h-14 w-14 rounded-2xl bg-amber-100/60 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-7 w-7 text-amber-500" strokeWidth={1.5} />
            </div>
            <h3 className="font-bold text-amber-800 text-lg">API Processing Unavailable</h3>
            <p className="text-[13px] text-amber-700 mt-1">{results.error}</p>
            <p className="text-[12px] text-amber-600 mt-2">Try viewing a pre-processed lesson from the dashboard instead, or check your API key.</p>
            <div className="flex gap-2 justify-center mt-5">
              <Button variant="outline" onClick={() => { setResults(null); setCurrentStep(0) }}>Try Again</Button>
              <Button onClick={() => navigate('/')}>Go to Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="animate-card-enter">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Process Transcript</h1>
        <p className="text-[15px] text-muted-foreground mt-1">Paste a lesson transcript and let AI analyse it</p>
      </div>

      {processing ? (
        <ProcessingAnimation currentStep={currentStep} />
      ) : (
        <div className="space-y-5 animate-card-enter animate-stagger-1">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200/60 p-4 text-[13px] text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label>Teacher</Label>
              <Select
                value={formData.teacher_id}
                onChange={e => setFormData({ ...formData, teacher_id: e.target.value })}
                className="mt-1.5"
              >
                <option value="">Select teacher...</option>
                {(teachers || []).map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </Select>
            </div>

            <div>
              <Label>Subject</Label>
              <Select
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                className="mt-1.5"
              >
                <option value="">Select subject...</option>
                {['English', 'Mathematics', 'Science', 'HASS', 'Music', 'Visual Arts', 'HPE', 'Technologies'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>

            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label>Period / Time</Label>
              <Input
                placeholder="e.g. Period 2 (9:30-10:15)"
                value={formData.period_or_time}
                onChange={e => setFormData({ ...formData, period_or_time: e.target.value })}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label>Year Level</Label>
              <Select
                value={formData.year_level}
                onChange={e => setFormData({ ...formData, year_level: e.target.value })}
                className="mt-1.5"
              >
                {[1, 2, 3, 4, 5, 6].map(y => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </Select>
            </div>

            <div>
              <Label>Class Group</Label>
              <Input
                value={formData.class_group}
                onChange={e => setFormData({ ...formData, class_group: e.target.value })}
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label>Lesson Transcript</Label>
            <Textarea
              placeholder="Paste the lesson transcript here..."
              value={formData.raw_transcript}
              onChange={e => setFormData({ ...formData, raw_transcript: e.target.value })}
              className="mt-1.5 min-h-[300px] font-mono text-[11px]"
            />
            <p className="text-[11px] text-muted-foreground mt-1.5 font-medium">
              {formData.raw_transcript.length > 0 ? `${formData.raw_transcript.split(/\s+/).length} words` : 'Paste the full transcript from your lesson recording'}
            </p>
          </div>

          <Button
            onClick={handleProcess}
            size="lg"
            disabled={!formData.raw_transcript || !formData.teacher_id || !formData.subject}
            className="w-full md:w-auto"
          >
            <Wand2 className="h-4 w-4 mr-2" />
            Process Transcript
          </Button>
        </div>
      )}
    </div>
  )
}
