import { useState } from 'react'
import { Settings, Users, GraduationCap, FileText, Plus, Pencil, Trash2, Upload, X, Save } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge, DiagnosisBadge } from '@/components/ui/badge'
import { Input, Textarea, Select, Label } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useApi, apiFetch } from '@/hooks/useApi'
import { useToast } from '@/components/ui/toast'

// ── Teacher Manager ──

function TeacherManager() {
  const { toast } = useToast()
  const { data: teachers, loading, refetch } = useApi('/teachers')
  const [editing, setEditing] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  const handleSave = async (teacher) => {
    if (teacher.id) {
      await apiFetch(`/admin/teachers/${teacher.id}`, { method: 'PUT', body: JSON.stringify(teacher) })
    } else {
      await apiFetch('/admin/teachers', { method: 'POST', body: JSON.stringify(teacher) })
    }
    setEditing(null)
    setShowAdd(false)
    toast('Teacher saved')
    refetch()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this teacher? This cannot be undone.')) return
    await apiFetch(`/admin/teachers/${id}`, { method: 'DELETE' })
    refetch()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">Teachers</h3>
        <Button size="sm" onClick={() => { setShowAdd(true); setEditing({ name: '', email: '', role: '', year_levels: [], subjects: [] }) }}>
          <Plus className="h-4 w-4 mr-1" /> Add Teacher
        </Button>
      </div>

      {(showAdd || editing) && (
        <TeacherForm
          teacher={editing}
          onSave={handleSave}
          onCancel={() => { setEditing(null); setShowAdd(false) }}
        />
      )}

      <div className="border border-border/50 rounded-2xl overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Email</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Role</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Subjects</th>
              <th className="w-24 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(teachers || []).map(t => (
              <tr key={t.id} className="border-t border-border/30 hover:bg-primary/[0.02] transition-colors">
                <td className="px-4 py-3 font-medium">{t.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{t.email}</td>
                <td className="px-4 py-3 text-muted-foreground">{t.role}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {(t.subjects || []).map(s => (
                      <span key={s} className="inline-flex rounded-lg bg-muted/50 px-2 py-0.5 text-[11px] font-medium">{s}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => setEditing(t)}><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                    <button className="p-1.5 rounded-lg hover:bg-rose-50 transition-colors" onClick={() => handleDelete(t.id)}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TeacherForm({ teacher, onSave, onCancel }) {
  const [form, setForm] = useState({
    ...teacher,
    year_levels: teacher.year_levels || [],
    subjects: teacher.subjects || [],
  })

  return (
    <Card className="border-primary/20">
      <CardContent className="pt-5 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-[11px]">Name</Label>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label className="text-[11px]">Email</Label>
            <Input value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} className="mt-1" />
          </div>
        </div>
        <div>
          <Label className="text-[11px]">Role</Label>
          <Input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="mt-1" placeholder="e.g. Classroom Teacher" />
        </div>
        <div>
          <Label className="text-[11px]">Subjects (comma-separated)</Label>
          <Input
            value={(form.subjects || []).join(', ')}
            onChange={e => setForm({ ...form, subjects: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
            className="mt-1" placeholder="e.g. English, Mathematics"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
          <Button size="sm" onClick={() => onSave(form)} disabled={!form.name || !form.role}>Save</Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ── Student Manager ──

function StudentManager() {
  const { data: students, loading, refetch } = useApi('/students')
  const [showAdd, setShowAdd] = useState(false)
  const [showImport, setShowImport] = useState(false)

  const handleAdd = async (student) => {
    await apiFetch('/admin/students', { method: 'POST', body: JSON.stringify(student) })
    setShowAdd(false)
    refetch()
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}? Associated lesson data and reports will also be removed.`)) return
    await apiFetch(`/admin/students/${id}`, { method: 'DELETE' })
    refetch()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">Students</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowImport(true)}>
            <Upload className="h-4 w-4 mr-1" /> Import CSV
          </Button>
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Student
          </Button>
        </div>
      </div>

      {showAdd && (
        <StudentForm
          onSave={handleAdd}
          onCancel={() => setShowAdd(false)}
        />
      )}

      {showImport && (
        <CsvImport onClose={() => setShowImport(false)} onDone={() => { setShowImport(false); refetch() }} />
      )}

      <div className="border border-border/50 rounded-2xl overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Year</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Class</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-[0.04em]">Diagnoses</th>
              <th className="w-16 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(students || []).map(s => (
              <tr key={s.id} className="border-t border-border/30 hover:bg-primary/[0.02] transition-colors">
                <td className="px-4 py-3 font-medium">{s.first_name} {s.last_name}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.year_level}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.class_group}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {(s.diagnoses || []).map(d => <DiagnosisBadge key={d} diagnosis={d} />)}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button className="p-1.5 rounded-lg hover:bg-rose-50 transition-colors" onClick={() => handleDelete(s.id, `${s.first_name} ${s.last_name}`)}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StudentForm({ onSave, onCancel }) {
  const [form, setForm] = useState({
    first_name: '', last_name: '', year_level: 3, class_group: '3C', diagnoses: [], accommodations: '', notes: ''
  })

  return (
    <Card className="border-primary/20">
      <CardContent className="pt-5 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label className="text-[11px]">First Name</Label><Input value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} className="mt-1" /></div>
          <div><Label className="text-[11px]">Last Name</Label><Input value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} className="mt-1" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label className="text-[11px]">Year Level</Label><Select value={form.year_level} onChange={e => setForm({ ...form, year_level: parseInt(e.target.value) })} className="mt-1"><option value={3}>3</option><option value={4}>4</option><option value={5}>5</option><option value={6}>6</option></Select></div>
          <div><Label className="text-[11px]">Class Group</Label><Input value={form.class_group} onChange={e => setForm({ ...form, class_group: e.target.value })} className="mt-1" /></div>
        </div>
        <div><Label className="text-[11px]">Diagnoses (comma-separated)</Label><Input value={form.diagnoses.join(', ')} onChange={e => setForm({ ...form, diagnoses: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} className="mt-1" placeholder="e.g. ADHD, ASD" /></div>
        <div><Label className="text-[11px]">Accommodations</Label><Textarea value={form.accommodations} onChange={e => setForm({ ...form, accommodations: e.target.value })} className="mt-1" rows={2} /></div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
          <Button size="sm" onClick={() => onSave(form)} disabled={!form.first_name || !form.last_name}>Add Student</Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ── CSV Import ──

function CsvImport({ onClose, onDone }) {
  const [parsed, setParsed] = useState(null)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState(null)

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target.result
      const lines = text.split('\n').filter(l => l.trim())
      if (lines.length < 2) return

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
      const students = lines.slice(1).map(line => {
        const values = []
        let current = '', inQuotes = false
        for (const ch of line) {
          if (ch === '"') { inQuotes = !inQuotes; continue }
          if (ch === ',' && !inQuotes) { values.push(current.trim()); current = ''; continue }
          current += ch
        }
        values.push(current.trim())

        const obj = {}
        headers.forEach((h, i) => { obj[h] = values[i] || '' })
        return {
          first_name: obj.first_name || obj['first name'] || '',
          last_name: obj.last_name || obj['last name'] || '',
          year_level: parseInt(obj.year_level || obj['year level'] || obj.year || '3'),
          class_group: obj.class_group || obj['class group'] || obj.class || '',
          diagnoses: obj.diagnoses || '',
          accommodations: obj.accommodations || '',
          notes: obj.notes || '',
        }
      }).filter(s => s.first_name && s.last_name)

      setParsed(students)
    }
    reader.readAsText(file)
  }

  const handleImport = async () => {
    setImporting(true)
    try {
      const res = await apiFetch('/admin/students/import', {
        method: 'POST',
        body: JSON.stringify({ students: parsed }),
      })
      setResult(res)
    } catch (err) {
      setResult({ error: err.message })
    } finally {
      setImporting(false)
    }
  }

  const downloadTemplate = () => {
    const csv = 'first_name,last_name,year_level,class_group,diagnoses,accommodations,notes\nJane,Smith,3,3C,"ADHD","Visual timer; movement breaks","Loves art"\nJohn,Doe,3,3C,,,"New student"'
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'student-import-template.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[13px]">Import Students from CSV</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X className="h-4 w-4" /></button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!result ? (
          <>
            <div className="flex items-center gap-3">
              <input type="file" accept=".csv" onChange={handleFile} className="text-[12px]" />
              <button className="text-[11px] text-primary hover:underline font-medium" onClick={downloadTemplate}>
                Download template
              </button>
            </div>

            {parsed && (
              <>
                <p className="text-[13px] text-foreground font-medium">{parsed.length} students found in CSV</p>
                <div className="border border-border/50 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-muted/50"><tr>
                      <th className="text-left px-3 py-2 font-semibold">Name</th>
                      <th className="text-left px-3 py-2 font-semibold">Year</th>
                      <th className="text-left px-3 py-2 font-semibold">Class</th>
                      <th className="text-left px-3 py-2 font-semibold">Diagnoses</th>
                    </tr></thead>
                    <tbody>
                      {parsed.map((s, i) => (
                        <tr key={i} className="border-t border-border/30">
                          <td className="px-3 py-1.5">{s.first_name} {s.last_name}</td>
                          <td className="px-3 py-1.5">{s.year_level}</td>
                          <td className="px-3 py-1.5">{s.class_group}</td>
                          <td className="px-3 py-1.5">{s.diagnoses}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Button size="sm" onClick={handleImport} disabled={importing}>
                  {importing ? 'Importing...' : `Import ${parsed.length} Students`}
                </Button>
              </>
            )}
          </>
        ) : result.error ? (
          <p className="text-[13px] text-rose-600">{result.error}</p>
        ) : (
          <div className="space-y-2">
            <p className="text-[13px] text-emerald-700 font-medium">Import complete: {result.created} created, {result.updated} updated</p>
            {result.errors?.length > 0 && (
              <div className="text-[11px] text-rose-600">
                {result.errors.map((e, i) => <p key={i}>{e}</p>)}
              </div>
            )}
            <Button size="sm" onClick={onDone}>Done</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ── School Settings ──

function SchoolSettings() {
  const { toast } = useToast()
  const { data: settings, loading, refetch } = useApi('/admin/settings')
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)

  if (loading) return <div className="h-32 skeleton rounded-2xl" />
  if (!form && settings) {
    setTimeout(() => setForm({ ...settings }), 0)
    return null
  }
  if (!form) return null

  const handleSave = async () => {
    setSaving(true)
    await apiFetch('/admin/settings', { method: 'PUT', body: JSON.stringify(form) })
    toast('Settings saved')
    setSaving(false)
    refetch()
  }

  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold text-foreground">School Settings</h3>
      <Card>
        <CardContent className="pt-5 space-y-3">
          <div><Label className="text-[11px]">School Name</Label><Input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-[11px]">State</Label>
              <Select value={form.state || 'QLD'} onChange={e => setForm({ ...form, state: e.target.value })} className="mt-1">
                <option value="QLD">Queensland</option><option value="NSW">New South Wales</option><option value="VIC">Victoria</option><option value="SA">South Australia</option><option value="WA">Western Australia</option><option value="TAS">Tasmania</option><option value="NT">Northern Territory</option><option value="ACT">ACT</option>
              </Select>
            </div>
            <div><Label className="text-[11px]">Curriculum Framework</Label>
              <Select value={form.curriculum_framework || ''} onChange={e => setForm({ ...form, curriculum_framework: e.target.value })} className="mt-1">
                <option value="Australian Curriculum v9">Australian Curriculum v9</option><option value="Australian Curriculum v8">Australian Curriculum v8</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-3.5 w-3.5 mr-1" /> {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ── Memory File Editor ──

function MemoryEditor() {
  const { toast } = useToast()
  const { data: schoolContext } = useApi('/memory/school-context')
  const { data: strategies } = useApi('/memory/teaching-strategies')
  const { data: studentFiles } = useApi('/memory/student-files')

  const [editingFile, setEditingFile] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)

  const startEdit = (fileType, content) => {
    setEditingFile(fileType)
    setEditContent(content)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (editingFile === 'school-context') {
        await apiFetch('/admin/memory/school-context', { method: 'PUT', body: JSON.stringify({ content: editContent }) })
      } else if (editingFile === 'teaching-strategies') {
        await apiFetch('/admin/memory/teaching-strategies', { method: 'PUT', body: JSON.stringify({ content: editContent }) })
      } else {
        await apiFetch(`/admin/memory/student/${editingFile}`, { method: 'PUT', body: JSON.stringify({ content: editContent }) })
      }
      toast('Memory file saved')
      setEditingFile(null)
    } catch (err) {
      console.error(err)
      toast('Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold text-foreground">Memory Files</h3>
      <p className="text-[12px] text-muted-foreground leading-relaxed">These files shape how the AI generates content. Edit school context to change tone, values, and terminology.</p>

      {editingFile ? (
        <Card className="border-primary/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[13px]">Editing: {editingFile}</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingFile(null)}>Cancel</Button>
                <Button size="sm" onClick={handleSave} disabled={saving}>
                  <Save className="h-3.5 w-3.5 mr-1" /> {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              rows={20}
              className="font-mono text-[11px]"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          <Card className="cursor-pointer hover:shadow-warm-sm transition-all duration-200" onClick={() => startEdit('school-context', schoolContext?.content || '')}>
            <CardContent className="py-4 flex items-center justify-between">
              <div>
                <p className="text-[13px] font-medium text-foreground">school-context.md</p>
                <p className="text-[11px] text-muted-foreground">School philosophy, language conventions, reporting style</p>
              </div>
              <Pencil className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-warm-sm transition-all duration-200" onClick={() => startEdit('teaching-strategies', strategies?.content || '')}>
            <CardContent className="py-4 flex items-center justify-between">
              <div>
                <p className="text-[13px] font-medium text-foreground">teaching-strategies.md</p>
                <p className="text-[11px] text-muted-foreground">Evidence-based strategies by diagnosis type</p>
              </div>
              <Pencil className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>

          {studentFiles?.files?.map(f => (
            <Card key={f.identifier} className="cursor-pointer hover:shadow-warm-sm transition-all duration-200" onClick={async () => {
              const res = await apiFetch(`/memory/student/${f.identifier}`)
              startEdit(f.identifier, res.content || '')
            }}>
              <CardContent className="py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-foreground">{f.filename}</p>
                  <p className="text-[11px] text-muted-foreground">Student insights file</p>
                </div>
                <Pencil className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main Admin Page ──

export default function Admin() {
  return (
    <div className="space-y-8">
      <div className="animate-card-enter">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">Admin Settings</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Manage teachers, students, school settings, and AI memory files</p>
      </div>

      <Tabs defaultValue="teachers">
        <TabsList>
          <TabsTrigger value="teachers">Teachers</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="school">School</TabsTrigger>
          <TabsTrigger value="memory">Memory Files</TabsTrigger>
        </TabsList>

        <TabsContent value="teachers"><TeacherManager /></TabsContent>
        <TabsContent value="students"><StudentManager /></TabsContent>
        <TabsContent value="school"><SchoolSettings /></TabsContent>
        <TabsContent value="memory"><MemoryEditor /></TabsContent>
      </Tabs>
    </div>
  )
}
