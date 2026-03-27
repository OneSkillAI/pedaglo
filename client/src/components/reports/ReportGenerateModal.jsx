import { useState } from 'react'
import { X, Loader2, CheckCircle, AlertCircle, Users, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, Label } from '@/components/ui/input'
import { DiagnosisBadge } from '@/components/ui/badge'
import { useApi, apiFetch } from '@/hooks/useApi'

export default function ReportGenerateModal({ onClose, onComplete }) {
  const { data: students } = useApi('/students')
  const { data: teachers } = useApi('/teachers')

  const [step, setStep] = useState('configure')
  const [reportType, setReportType] = useState('progress')
  const [term, setTerm] = useState('1')
  const [year, setYear] = useState('2025')
  const [selectedStudents, setSelectedStudents] = useState([])
  const [selectAll, setSelectAll] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, results: [] })
  const [error, setError] = useState(null)

  const toggleStudent = (id) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedStudents([])
    } else {
      setSelectedStudents(students?.map(s => s.id) || [])
    }
    setSelectAll(!selectAll)
  }

  const handleGenerate = async () => {
    if (selectedStudents.length === 0) return

    setStep('generating')
    setProgress({ current: 0, total: selectedStudents.length, results: [] })
    setError(null)

    try {
      const result = await apiFetch('/reports/generate', {
        method: 'POST',
        body: JSON.stringify({
          student_ids: selectedStudents,
          report_type: reportType,
          term: parseInt(term),
          year: parseInt(year),
        }),
      })

      setProgress({
        current: result.reports.length,
        total: selectedStudents.length,
        results: result.reports,
      })
      setStep('done')
    } catch (err) {
      setError(err.message)
      setStep('done')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm">
      <div className="bg-card rounded-2xl shadow-warm-lg w-full max-w-2xl max-h-[85vh] flex flex-col border border-border/50 animate-card-enter">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/50">
          <h2 className="text-lg font-bold tracking-[-0.01em] text-foreground">Generate Reports</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 'configure' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Report settings */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Report Type</Label>
                  <Select value={reportType} onChange={e => setReportType(e.target.value)} className="mt-1.5">
                    <option value="progress">Progress Report</option>
                    <option value="end_of_term">End of Term</option>
                    <option value="handover">Handover Report</option>
                  </Select>
                </div>
                <div>
                  <Label>Term</Label>
                  <Select value={term} onChange={e => setTerm(e.target.value)} className="mt-1.5">
                    <option value="1">Term 1</option>
                    <option value="2">Term 2</option>
                    <option value="3">Term 3</option>
                    <option value="4">Term 4</option>
                  </Select>
                </div>
                <div>
                  <Label>Year</Label>
                  <Select value={year} onChange={e => setYear(e.target.value)} className="mt-1.5">
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                  </Select>
                </div>
              </div>

              {/* Student selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Select Students</Label>
                  <button
                    className="text-[11px] text-primary hover:underline font-medium"
                    onClick={handleSelectAll}
                  >
                    {selectAll ? 'Deselect all' : 'Select all'}
                  </button>
                </div>
                <div className="border border-border/50 rounded-xl max-h-64 overflow-y-auto">
                  {students?.map(student => (
                    <label
                      key={student.id}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-primary/[0.02] cursor-pointer border-b border-border/30 last:border-0 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student.id)}
                        onChange={() => toggleStudent(student.id)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />
                      <span className="text-[13px] font-medium text-foreground">
                        {student.first_name} {student.last_name}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Year {student.year_level} | {student.class_group}
                      </span>
                      <div className="flex gap-1 ml-auto">
                        {(student.diagnoses || []).map(d => (
                          <DiagnosisBadge key={d} diagnosis={d} />
                        ))}
                      </div>
                    </label>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground mt-2 font-medium">
                  <Users className="h-3 w-3 inline mr-1" />
                  {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''} selected
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border/50 flex justify-end gap-3">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button
                onClick={handleGenerate}
                disabled={selectedStudents.length === 0}
              >
                <Wand2 className="h-4 w-4 mr-2" />
                Generate {selectedStudents.length} Report{selectedStudents.length !== 1 ? 's' : ''}
              </Button>
            </div>
          </>
        )}

        {step === 'generating' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
              <Wand2 className="h-7 w-7 text-primary animate-breathe" strokeWidth={1.5} />
            </div>
            <p className="text-lg font-bold text-foreground mb-2 tracking-[-0.01em]">Generating Reports...</p>
            <p className="text-[13px] text-muted-foreground">
              Processing {selectedStudents.length} report{selectedStudents.length !== 1 ? 's' : ''}. This may take a moment.
            </p>
            <div className="w-64 h-2 bg-muted rounded-full mt-6 overflow-hidden">
              <div className="h-full bg-primary rounded-full animate-pulse" style={{ width: '60%' }} />
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="flex-1 px-6 py-10">
            {error ? (
              <div className="text-center">
                <div className="h-14 w-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-5">
                  <AlertCircle className="h-7 w-7 text-rose-500" strokeWidth={1.5} />
                </div>
                <p className="text-lg font-bold text-foreground mb-2 tracking-[-0.01em]">Generation Failed</p>
                <p className="text-[13px] text-muted-foreground">{error}</p>
              </div>
            ) : (
              <div className="text-center">
                <div className="h-14 w-14 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                  <CheckCircle className="h-7 w-7 text-emerald-500" strokeWidth={1.5} />
                </div>
                <p className="text-lg font-bold text-foreground mb-2 tracking-[-0.01em]">Reports Generated!</p>
                <p className="text-[13px] text-muted-foreground">
                  {progress.results.length} report{progress.results.length !== 1 ? 's' : ''} created as drafts. Review and edit them before finalising.
                </p>
                {progress.results.length > 0 && (
                  <div className="mt-5 space-y-1.5 text-left max-h-48 overflow-y-auto">
                    {progress.results.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-[12px] px-3 py-2 rounded-xl bg-emerald-50/50 border border-emerald-200/40">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-800 font-medium">Report #{r.id} created</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-center gap-3 mt-8">
              <Button variant="outline" onClick={onClose}>Close</Button>
              <Button onClick={onComplete}>View Reports</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
