import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import {
  ArrowLeft, Save, CheckCircle, Download, Eye, PenLine,
  Bold, Italic, Underline as UnderlineIcon, List, ListOrdered, Heading2,
  Undo, Redo, AlertCircle, Sparkles
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge, DiagnosisBadge } from '@/components/ui/badge'
import { useApi, apiFetch } from '@/hooks/useApi'
import { useToast } from '@/components/ui/toast'

function EditorToolbar({ editor }) {
  if (!editor) return null

  const btnClass = (active) =>
    `p-2 rounded-lg transition-all duration-200 ${active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`

  return (
    <div className="flex items-center gap-0.5 px-4 py-2.5 border-b border-border/50 flex-wrap bg-muted/20">
      <button className={btnClass(editor.isActive('bold'))} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold className="h-4 w-4" />
      </button>
      <button className={btnClass(editor.isActive('italic'))} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic className="h-4 w-4" />
      </button>
      <button className={btnClass(editor.isActive('underline'))} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon className="h-4 w-4" />
      </button>
      <div className="w-px h-5 bg-border/50 mx-1.5" />
      <button className={btnClass(editor.isActive('heading', { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        <Heading2 className="h-4 w-4" />
      </button>
      <button className={btnClass(editor.isActive('bulletList'))} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List className="h-4 w-4" />
      </button>
      <button className={btnClass(editor.isActive('orderedList'))} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered className="h-4 w-4" />
      </button>
      <div className="w-px h-5 bg-border/50 mx-1.5" />
      <button className={btnClass(false)} onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
        <Undo className="h-4 w-4" />
      </button>
      <button className={btnClass(false)} onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
        <Redo className="h-4 w-4" />
      </button>
    </div>
  )
}

function EditDiffSummary({ diff }) {
  if (!diff || !diff.edit_rate) return null

  const percentage = (diff.edit_rate * 100).toFixed(1)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-[13px]">Edit Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="text-2xl font-bold text-foreground">{percentage}%</div>
          <div className="flex-1">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Edit distance from AI-generated version</p>
          </div>
        </div>
        {diff.additions?.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold text-emerald-700 mb-1">Additions:</p>
            <div className="space-y-1">
              {diff.additions.slice(0, 5).map((a, i) => (
                <p key={i} className="text-[11px] text-emerald-600 bg-emerald-50/50 rounded-lg px-2.5 py-1">+ {a}</p>
              ))}
            </div>
          </div>
        )}
        {diff.deletions?.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold text-rose-700 mb-1">Deletions:</p>
            <div className="space-y-1">
              {diff.deletions.slice(0, 5).map((d, i) => (
                <p key={i} className="text-[11px] text-rose-600 bg-rose-50/50 rounded-lg px-2.5 py-1">- {d}</p>
              ))}
            </div>
          </div>
        )}
        {diff.word_count_change !== undefined && diff.word_count_change !== 0 && (
          <p className="text-[11px] text-muted-foreground font-medium">
            Word count: {diff.word_count_change > 0 ? '+' : ''}{diff.word_count_change}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default function ReportEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data: report, loading, refetch } = useApi(`/reports/${id}`)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [viewMode, setViewMode] = useState('edit')
  const [editDiff, setEditDiff] = useState(null)

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none px-6 py-5 min-h-[400px] focus:outline-none text-foreground',
      },
    },
  })

  useEffect(() => {
    if (report && editor) {
      const content = report.teacher_edited_content || report.generated_content || ''
      editor.commands.setContent(content.replace(/\n/g, '<br>'))
      setEditDiff(report.edit_diff)
    }
  }, [report, editor])

  const handleSave = useCallback(async () => {
    if (!editor) return
    setSaving(true)
    setSaved(false)

    try {
      const htmlContent = editor.getHTML()
      const textContent = htmlContent
        .replace(/<br\s*\/?>/g, '\n')
        .replace(/<\/p><p>/g, '\n\n')
        .replace(/<[^>]*>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&nbsp;/g, ' ')
        .trim()

      const result = await apiFetch(`/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          teacher_edited_content: textContent,
          status: 'reviewed',
        }),
      })
      setEditDiff(result.edit_diff)
      setSaved(true)
      toast('Report saved successfully')
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      console.error('Save failed:', err)
      toast('Failed to save report', 'error')
    } finally {
      setSaving(false)
    }
  }, [editor, id])

  const handleFinalise = async () => {
    await handleSave()
    try {
      await apiFetch(`/reports/${id}/finalise`, { method: 'POST' })
      toast('Report finalised successfully')
      refetch()
    } catch (err) {
      console.error('Finalise failed:', err)
      toast('Failed to finalise report', 'error')
    }
  }

  const handleDownloadPDF = async () => {
    const res = await fetch(`/api/reports/${id}/pdf`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report-${id}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 skeleton rounded-xl" />
          <div className="space-y-2"><div className="h-6 w-48 skeleton rounded-lg" /><div className="h-4 w-64 skeleton rounded-lg" /></div>
        </div>
        <div className="h-96 skeleton rounded-2xl" />
      </div>
    )
  }

  if (!report) {
    return (
      <div className="text-center py-16">
        <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="h-7 w-7 text-muted-foreground/30" strokeWidth={1.5} />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Report not found</p>
      </div>
    )
  }

  const isFinalised = report.status === 'finalised'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-card-enter">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/reports')} className="rounded-xl">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
              {report.first_name} {report.last_name}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[13px] text-muted-foreground font-medium">
                {report.report_type === 'progress' ? 'Progress Report' : report.report_type === 'end_of_term' ? 'End of Term' : 'Handover Report'} — Term {report.term}, {report.year}
              </span>
              {report.diagnoses?.map(d => (
                <DiagnosisBadge key={d} diagnosis={d} />
              ))}
              <span className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-0.5 text-[11px] font-semibold ${
                report.status === 'finalised' ? 'border-emerald-200/80 bg-emerald-50 text-emerald-700' :
                report.status === 'reviewed' ? 'border-sky-200/80 bg-sky-50 text-sky-700' :
                'border-amber-200/80 bg-amber-50 text-amber-700'
              }`}>
                {report.status === 'finalised' ? 'Finalised' : report.status === 'reviewed' ? 'Reviewed' : 'Draft'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex rounded-xl border border-border/50 overflow-hidden">
            <button
              className={`px-3 py-1.5 text-[12px] font-semibold transition-all duration-200 ${viewMode === 'edit' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}
              onClick={() => setViewMode('edit')}
            >
              <PenLine className="h-3.5 w-3.5 inline mr-1" />
              Edit
            </button>
            <button
              className={`px-3 py-1.5 text-[12px] font-semibold transition-all duration-200 ${viewMode === 'preview' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}
              onClick={() => setViewMode('preview')}
            >
              <Eye className="h-3.5 w-3.5 inline mr-1" />
              Preview
            </button>
          </div>

          {!isFinalised && (
            <>
              <Button variant="outline" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <span className="flex items-center gap-1.5">
                    <div className="h-3.5 w-3.5 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : saved ? (
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <CheckCircle className="h-3.5 w-3.5" />
                    Saved
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Save className="h-3.5 w-3.5" />
                    Save
                  </span>
                )}
              </Button>
              <Button onClick={handleFinalise}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Finalise
              </Button>
            </>
          )}
          {isFinalised && (
            <Button onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Editor */}
        <Card className="overflow-hidden">
          {viewMode === 'edit' && !isFinalised ? (
            <>
              <EditorToolbar editor={editor} />
              <EditorContent editor={editor} />
            </>
          ) : (
            <CardContent className="py-6">
              <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap leading-[1.75]">
                {report.teacher_edited_content || report.generated_content}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Student context */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-[13px]">Student Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">Year Level</p>
                <p className="text-[13px] font-semibold">{report.year_level} — {report.class_group}</p>
              </div>
              {report.accommodations && (
                <div>
                  <p className="text-[11px] text-muted-foreground font-medium">Accommodations</p>
                  <p className="text-[11px] text-foreground mt-0.5 leading-relaxed">{report.accommodations}</p>
                </div>
              )}
              {report.effective_strategies?.length > 0 && (
                <div>
                  <p className="text-[11px] text-muted-foreground font-medium mb-1.5">Key Strategies</p>
                  <div className="flex flex-wrap gap-1">
                    {report.effective_strategies.slice(0, 5).map((s, i) => {
                      const text = typeof s === 'string' ? s : s.strategy
                      return (
                        <span key={i} className="inline-flex rounded-lg bg-amber-50 border border-amber-200/60 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                          {text}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">Teacher</p>
                <p className="text-[13px] font-semibold">{report.teacher_name}</p>
              </div>
              {report.prompt_version_used && (
                <div>
                  <p className="text-[11px] text-muted-foreground font-medium">Prompt Version</p>
                  <p className="text-[11px] text-foreground font-medium">v{report.prompt_version_used}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Edit diff */}
          <EditDiffSummary diff={editDiff} />

          {/* AI-generated original */}
          {report.teacher_edited_content && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-[13px] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-muted-foreground" strokeWidth={1.8} />
                  Original (AI-generated)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl bg-muted/40 border border-border/30 p-4 max-h-48 overflow-y-auto">
                  <p className="text-[11px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {report.generated_content}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
