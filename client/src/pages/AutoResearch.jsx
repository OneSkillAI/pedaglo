import { useState } from 'react'
import { Brain, Play, RotateCcw, TrendingUp, Clock, CheckCircle, AlertTriangle, History } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useApi, apiFetch } from '@/hooks/useApi'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

const promptTypeLabels = {
  transcript_processing: 'Transcript Processing',
  report_generation: 'Report Generation',
  lesson_review: 'Lesson Review',
}

const promptTypeColors = {
  transcript_processing: '#0D9488',
  report_generation: '#8B5CF6',
  lesson_review: '#10B981',
}

function EvalScoreChart({ history, promptType }) {
  if (!history || history.length === 0) return null

  const data = history.map(h => ({
    version: `v${h.version_number}`,
    score: h.eval_score,
    active: h.is_active,
  }))

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
          <XAxis dataKey="version" tick={{ fontSize: 11, fill: '#78716C' }} />
          <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: '#78716C' }} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
          <Tooltip
            formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Eval Score']}
            contentStyle={{ fontSize: 12, borderRadius: 12, border: '1px solid #E7E5E4', boxShadow: '0 4px 14px -3px rgba(28, 25, 23, 0.05)' }}
          />
          <ReferenceLine y={0.8} stroke="#10B981" strokeDasharray="3 3" label={{ value: 'Target', fill: '#10B981', fontSize: 10 }} />
          <Line
            type="monotone"
            dataKey="score"
            stroke={promptTypeColors[promptType] || '#0D9488'}
            strokeWidth={2}
            dot={{ fill: promptTypeColors[promptType] || '#0D9488', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function PromptVersionCard({ type, data, onRun, onRollback, running }) {
  const label = promptTypeLabels[type] || type
  const color = promptTypeColors[type] || '#0D9488'

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[13px] flex items-center gap-2.5">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
            {label}
          </CardTitle>
          <Button
            size="sm"
            onClick={() => onRun(type)}
            disabled={running}
          >
            {running ? (
              <span className="flex items-center gap-1.5">
                <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Running...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Play className="h-3.5 w-3.5" />
                Run Cycle
              </span>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current stats */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Active Version</p>
            <p className="text-lg font-bold text-foreground">v{data.active_version}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Eval Score</p>
            <p className="text-lg font-bold" style={{ color }}>
              {(data.eval_score * 100).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Teacher Edits</p>
            <p className="text-lg font-bold text-foreground">{data.total_edits_available}</p>
          </div>
        </div>

        {/* Score chart */}
        <EvalScoreChart history={data.history} promptType={type} />

        {/* Version history */}
        {data.history && data.history.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground mb-2 uppercase tracking-[0.04em]">Version History</p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {[...data.history].reverse().map(v => (
                <div
                  key={v.version_number}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] ${v.is_active ? 'bg-primary/5 border border-primary/15' : 'bg-muted/40'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">v{v.version_number}</span>
                    <span className="text-muted-foreground">{(v.eval_score * 100).toFixed(1)}%</span>
                    {v.is_active ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-700 bg-emerald-50 rounded-xl px-2 py-0.5 font-semibold">
                        <CheckCircle className="h-2.5 w-2.5" /> Active
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{v.created_at?.split('T')[0] || ''}</span>
                    {!v.is_active && (
                      <button
                        className="text-primary hover:underline font-medium"
                        onClick={() => onRollback(v.version_number, type)}
                      >
                        Rollback
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.last_updated && (
          <p className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
            <Clock className="h-3 w-3" />
            Last updated: {data.last_updated}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function ChangelogViewer({ history }) {
  if (!history || history.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <History className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
          </div>
          <p className="text-[13px] text-muted-foreground font-medium">No changelog entries yet</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2.5">
      {history.map(entry => (
        <Card key={entry.id}>
          <CardContent className="py-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="text-[13px] font-medium text-foreground">
                  {promptTypeLabels[entry.prompt_type] || entry.prompt_type}
                </span>
                <span className="text-[11px] text-muted-foreground ml-2">v{entry.version_number}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold" style={{ color: promptTypeColors[entry.prompt_type] }}>
                  {(entry.eval_score * 100).toFixed(1)}%
                </span>
                {entry.is_active ? (
                  <Badge variant="default" className="text-[10px]">Active</Badge>
                ) : (
                  <Badge variant="secondary" className="text-[10px]">Inactive</Badge>
                )}
              </div>
            </div>
            {entry.change_notes && (
              <p className="text-[11px] text-muted-foreground leading-relaxed">{entry.change_notes}</p>
            )}
            <p className="text-[10px] text-muted-foreground mt-2 font-medium">{entry.created_at}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function AutoResearch() {
  const { data: status, loading: statusLoading, refetch: refetchStatus } = useApi('/auto-research/status')
  const { data: history, loading: historyLoading, refetch: refetchHistory } = useApi('/auto-research/history')
  const [runningType, setRunningType] = useState(null)
  const [lastResult, setLastResult] = useState(null)

  const handleRunCycle = async (promptType) => {
    setRunningType(promptType)
    setLastResult(null)
    try {
      const result = await apiFetch('/auto-research/run', {
        method: 'POST',
        body: JSON.stringify({ prompt_type: promptType }),
      })
      setLastResult(result)
      refetchStatus()
      refetchHistory()
    } catch (err) {
      setLastResult({ success: false, message: err.message })
    } finally {
      setRunningType(null)
    }
  }

  const handleRollback = async (versionNumber, promptType) => {
    const versions = status?.[promptType]?.history || []
    const version = versions.find(v => v.version_number === versionNumber)
    if (!version) return

    const allHistory = history || []
    const match = allHistory.find(h => h.prompt_type === promptType && h.version_number === versionNumber)
    if (!match) return

    try {
      await apiFetch(`/auto-research/rollback/${match.id}`, { method: 'POST' })
      refetchStatus()
      refetchHistory()
    } catch (err) {
      console.error('Rollback failed:', err)
    }
  }

  if (statusLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 skeleton rounded-lg w-48" />
        {[1, 2, 3].map(i => <div key={i} className="h-64 skeleton rounded-2xl" />)}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-card-enter">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Auto-Research</h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          Self-improving prompt system. Analyses teacher edits to improve AI-generated content over time.
        </p>
      </div>

      {/* Last result notification */}
      {lastResult && (
        <Card className={`animate-card-enter ${lastResult.success && lastResult.deployed ? 'border-emerald-200/60 bg-emerald-50/30' : lastResult.success ? 'border-amber-200/60 bg-amber-50/30' : 'border-rose-200/60 bg-rose-50/30'}`}>
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              {lastResult.success && lastResult.deployed ? (
                <CheckCircle className="h-5 w-5 text-emerald-600 mt-0.5" />
              ) : lastResult.success ? (
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-rose-600 mt-0.5" />
              )}
              <div>
                {lastResult.success && lastResult.deployed ? (
                  <>
                    <p className="text-[13px] font-semibold text-emerald-800">
                      New prompt deployed! v{lastResult.previousVersion} → v{lastResult.newVersion}
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-1">
                      Eval score improved: {(lastResult.previousScore * 100).toFixed(1)}% → {(lastResult.newScore * 100).toFixed(1)}% (analysed {lastResult.editsAnalysed} teacher edits)
                    </p>
                    {lastResult.patterns && (
                      <div className="mt-2 space-y-1">
                        {lastResult.patterns.map((p, i) => (
                          <p key={i} className="text-[11px] text-emerald-700">• {p.pattern} ({p.frequency})</p>
                        ))}
                      </div>
                    )}
                  </>
                ) : lastResult.success ? (
                  <p className="text-[13px] font-semibold text-amber-800">{lastResult.message || 'Cycle complete but new prompt was not deployed (no score improvement).'}</p>
                ) : (
                  <p className="text-[13px] font-semibold text-rose-800">{lastResult.message || 'Auto-research cycle failed.'}</p>
                )}
              </div>
              <button className="ml-auto text-muted-foreground hover:text-foreground transition-colors" onClick={() => setLastResult(null)}>×</button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="prompts">
        <TabsList>
          <TabsTrigger value="prompts">Prompt Versions</TabsTrigger>
          <TabsTrigger value="changelog">Changelog</TabsTrigger>
        </TabsList>

        <TabsContent value="prompts">
          <div className="space-y-6 mt-4">
            {status && Object.entries(status).map(([type, data]) => (
              <PromptVersionCard
                key={type}
                type={type}
                data={data}
                onRun={handleRunCycle}
                onRollback={handleRollback}
                running={runningType === type}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="changelog">
          <div className="mt-4">
            <ChangelogViewer history={history} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
