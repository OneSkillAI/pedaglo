import { useNavigate } from 'react-router-dom'
import {
  Users, GraduationCap, BookOpen, ArrowRight, Clock,
  ClipboardList, Lightbulb, UsersRound, CheckCircle, PenLine, FileText, Sparkles
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'

function StatCard({ icon: Icon, iconBg, iconColor, label, value, sublabel, onClick, delay = 0 }) {
  return (
    <Card
      className={`group cursor-pointer transition-lift hover:shadow-warm-md animate-card-enter ${delay ? `animate-stagger-${delay}` : ''}`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold tracking-tight text-foreground mt-1">{value}</p>
            {sublabel && <div className="mt-1.5">{sublabel}</div>}
          </div>
          <div className={`h-12 w-12 rounded-2xl ${iconBg} flex items-center justify-center transition-transform duration-200 group-hover:scale-105`}>
            <Icon className={`h-5.5 w-5.5 ${iconColor}`} strokeWidth={1.8} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function QuickAction({ icon: Icon, iconColor, title, description, onClick, primary, delay = 0 }) {
  return (
    <Card
      className={`group cursor-pointer transition-lift hover:shadow-warm-md animate-card-enter ${delay ? `animate-stagger-${delay}` : ''} ${
        primary ? 'border-primary/20 bg-gradient-to-br from-primary/[0.04] to-teal-50/30' : ''
      }`}
      onClick={onClick}
    >
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`h-10 w-10 rounded-xl ${primary ? 'bg-primary/10' : 'bg-muted'} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}>
          <Icon className={`h-5 w-5 ${iconColor}`} strokeWidth={1.8} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[13px] text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
        </div>
        <ArrowRight className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${primary ? 'text-primary' : 'text-muted-foreground/40'}`} />
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { data: stats } = useApi('/stats')
  const { data: lessons } = useApi('/lessons?limit=5')
  const { data: reports } = useApi('/reports')
  const { data: settings } = useApi('/admin/settings')

  const schoolName = settings?.name || 'Riverside International School'

  const reportStats = reports ? {
    total: reports.length,
    draft: reports.filter(r => r.status === 'draft').length,
    finalised: reports.filter(r => r.status === 'finalised').length,
  } : { total: 0, draft: 0, finalised: 0 }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="animate-card-enter">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-[15px]">{schoolName}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users} iconBg="bg-teal-50" iconColor="text-teal-600"
          label="Students" value={stats?.students || 0}
          onClick={() => navigate('/students')} delay={1}
        />
        <StatCard
          icon={ClipboardList} iconBg="bg-emerald-50" iconColor="text-emerald-600"
          label="Reports" value={reportStats.total}
          sublabel={
            <div className="flex items-center gap-2.5">
              {reportStats.draft > 0 && (
                <span className="text-[11px] text-amber-600/80 flex items-center gap-0.5 font-medium">
                  <PenLine className="h-3 w-3" /> {reportStats.draft} draft
                </span>
              )}
              {reportStats.finalised > 0 && (
                <span className="text-[11px] text-emerald-600/80 flex items-center gap-0.5 font-medium">
                  <CheckCircle className="h-3 w-3" /> {reportStats.finalised} done
                </span>
              )}
            </div>
          }
          onClick={() => navigate('/reports')} delay={2}
        />
        <StatCard
          icon={BookOpen} iconBg="bg-violet-50" iconColor="text-violet-600"
          label="Lessons Processed" value={stats?.lessons || 0}
          sublabel={stats?.lessonsThisWeek > 0 ? (
            <p className="text-[11px] text-muted-foreground font-medium">{stats.lessonsThisWeek} this week</p>
          ) : null}
          delay={3}
        />
        <StatCard
          icon={GraduationCap} iconBg="bg-amber-50" iconColor="text-amber-600"
          label="Teachers" value={stats?.teachers || 0}
          delay={4}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <QuickAction
          icon={Sparkles} iconColor="text-primary"
          title="Process a Transcript"
          description="Paste a lesson transcript and let AI do the analysis"
          onClick={() => navigate('/process')}
          primary delay={3}
        />
        <QuickAction
          icon={UsersRound} iconColor="text-muted-foreground"
          title="Class Insights"
          description="Engagement, invisible students, and strategies"
          onClick={() => navigate('/classes')}
          delay={4}
        />
        <QuickAction
          icon={Lightbulb} iconColor="text-amber-500"
          title="Strategies Library"
          description="Browse evidence-based teaching strategies"
          onClick={() => navigate('/strategies')}
          delay={5}
        />
      </div>

      {/* Recent Lessons */}
      <Card className="animate-card-enter animate-stagger-5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2.5 text-base">
              <Clock className="h-4.5 w-4.5 text-muted-foreground" strokeWidth={1.8} />
              Recent Lessons
            </CardTitle>
            {lessons && lessons.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/process')} className="text-xs">
                View All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {lessons && lessons.length > 0 ? (
            <div className="space-y-2.5">
              {lessons.map((lesson, i) => (
                <div
                  key={lesson.id}
                  className={`flex items-center justify-between rounded-xl border border-border/40 p-4 hover:bg-primary/[0.02] hover:border-primary/20 transition-all duration-200 cursor-pointer animate-card-enter animate-stagger-${i + 1}`}
                  onClick={() => navigate(`/lessons/${lesson.id}`)}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-muted/60 flex items-center justify-center text-xs font-semibold text-muted-foreground tracking-wide">
                      {lesson.subject?.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-[13px] text-foreground">{lesson.subject} — {lesson.teacher_name}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {lesson.date} {lesson.period_or_time ? `| ${lesson.period_or_time}` : ''}
                        {lesson.class_group && ` | ${lesson.class_group}`}
                      </p>
                    </div>
                  </div>
                  {lesson.inclusivity_score != null && (
                    <div className="text-right">
                      <div className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        lesson.inclusivity_score >= 0.8 ? 'bg-emerald-50 text-emerald-700' :
                        lesson.inclusivity_score >= 0.6 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {Math.round(lesson.inclusivity_score * 100)}%
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No lessons processed yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Process your first transcript to see insights here</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate('/process')}>
                <FileText className="h-3.5 w-3.5 mr-1.5" />
                Process a Transcript
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
