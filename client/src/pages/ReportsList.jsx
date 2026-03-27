import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Plus, Download, CheckCircle, Clock, PenLine, Filter, ClipboardList } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge, DiagnosisBadge } from '@/components/ui/badge'
import { Select, Label } from '@/components/ui/input'
import { useApi, apiFetch } from '@/hooks/useApi'
import ReportGenerateModal from '@/components/reports/ReportGenerateModal'

const statusConfig = {
  draft: { label: 'Draft', icon: PenLine, color: 'border-amber-200/80 bg-amber-50 text-amber-700' },
  reviewed: { label: 'Reviewed', icon: Clock, color: 'border-sky-200/80 bg-sky-50 text-sky-700' },
  finalised: { label: 'Finalised', icon: CheckCircle, color: 'border-emerald-200/80 bg-emerald-50 text-emerald-700' },
}

const reportTypeLabels = {
  progress: 'Progress Report',
  end_of_term: 'End of Term',
  handover: 'Handover Report',
}

function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.draft
  return (
    <span className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-0.5 text-[11px] font-semibold ${config.color}`}>
      <config.icon className="h-3 w-3" />
      {config.label}
    </span>
  )
}

export default function ReportsList() {
  const navigate = useNavigate()
  const [showGenerate, setShowGenerate] = useState(false)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterType, setFilterType] = useState('')

  const queryParams = [
    filterStatus && `status=${filterStatus}`,
    filterType && `report_type=${filterType}`,
  ].filter(Boolean).join('&')

  const { data: reports, loading, refetch } = useApi(`/reports${queryParams ? `?${queryParams}` : ''}`, [filterStatus, filterType])

  const [batchDownloading, setBatchDownloading] = useState(false)

  const handleDownloadPDF = async (e, reportId) => {
    e.stopPropagation()
    const res = await fetch(`/api/reports/${reportId}/pdf`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report-${reportId}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleBatchDownload = async () => {
    const finalisedIds = reports?.filter(r => r.status === 'finalised').map(r => r.id)
    if (!finalisedIds?.length) return
    setBatchDownloading(true)
    try {
      const res = await fetch('/api/reports/batch-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_ids: finalisedIds }),
      })
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'batch-reports.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setBatchDownloading(false)
    }
  }

  const stats = reports ? {
    total: reports.length,
    draft: reports.filter(r => r.status === 'draft').length,
    reviewed: reports.filter(r => r.status === 'reviewed').length,
    finalised: reports.filter(r => r.status === 'finalised').length,
  } : { total: 0, draft: 0, reviewed: 0, finalised: 0 }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-card-enter">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Reports</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Generate, edit, and manage student reports</p>
        </div>
        <div className="flex items-center gap-2">
          {stats.finalised > 0 && (
            <Button variant="outline" onClick={handleBatchDownload} disabled={batchDownloading}>
              <Download className="h-4 w-4 mr-2" />
              {batchDownloading ? 'Generating...' : `Download All (${stats.finalised})`}
            </Button>
          )}
          <Button onClick={() => setShowGenerate(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Generate Reports
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 animate-card-enter animate-stagger-1">
        {[
          { label: 'Total', value: stats.total, color: 'text-foreground', bg: 'bg-muted/50' },
          { label: 'Drafts', value: stats.draft, color: 'text-amber-600', bg: 'bg-amber-50/50' },
          { label: 'Reviewed', value: stats.reviewed, color: 'text-sky-600', bg: 'bg-sky-50/50' },
          { label: 'Finalised', value: stats.finalised, color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="pt-6 text-center">
              <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-[0.04em]">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color} mt-1`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="animate-card-enter animate-stagger-2">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center gap-4">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <div className="flex gap-3">
              <div>
                <Label className="text-[11px] text-muted-foreground">Status</Label>
                <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-40 mt-1">
                  <option value="">All statuses</option>
                  <option value="draft">Draft</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="finalised">Finalised</option>
                </Select>
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Type</Label>
                <Select value={filterType} onChange={e => setFilterType(e.target.value)} className="w-44 mt-1">
                  <option value="">All types</option>
                  <option value="progress">Progress Report</option>
                  <option value="end_of_term">End of Term</option>
                  <option value="handover">Handover Report</option>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-20 skeleton rounded-2xl" />)}
        </div>
      ) : !reports || reports.length === 0 ? (
        <Card className="animate-card-enter animate-stagger-3">
          <CardContent className="py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
              <ClipboardList className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No reports yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Generate your first batch to get started</p>
            <Button className="mt-5" onClick={() => setShowGenerate(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Generate Reports
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {reports.map((report, i) => (
            <Card
              key={report.id}
              className={`group cursor-pointer transition-lift hover:shadow-warm-md hover:border-primary/20 animate-card-enter animate-stagger-${Math.min(i + 1, 6)}`}
              onClick={() => navigate(`/reports/${report.id}`)}
            >
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/8 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <FileText className="h-5 w-5 text-primary" strokeWidth={1.8} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-[13px]">
                          {report.first_name} {report.last_name}
                        </span>
                        {report.diagnoses?.map(d => (
                          <DiagnosisBadge key={d} diagnosis={d} />
                        ))}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                        {reportTypeLabels[report.report_type] || report.report_type} — Term {report.term}, {report.year} — {report.teacher_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {report.edit_distance_score > 0 && (
                      <span className="text-[11px] text-muted-foreground font-medium">
                        {(report.edit_distance_score * 100).toFixed(0)}% edited
                      </span>
                    )}
                    <StatusBadge status={report.status} />
                    {report.status === 'finalised' && (
                      <Button variant="ghost" size="sm" onClick={(e) => handleDownloadPDF(e, report.id)} className="rounded-xl">
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showGenerate && (
        <ReportGenerateModal
          onClose={() => setShowGenerate(false)}
          onComplete={() => { setShowGenerate(false); refetch() }}
        />
      )}
    </div>
  )
}
