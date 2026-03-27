import { Router } from 'express'
import { getDb } from '../db/database.js'
import { generateBatchReports, computeEditDiff } from '../services/report-generator.js'
import { generateReportPDF, generateBatchPDF } from '../services/pdf-generator.js'

const router = Router()

// List reports with filters
router.get('/', (req, res) => {
  const db = getDb()
  const { student_id, teacher_id, term, year, status, report_type, class_group } = req.query

  let query = `
    SELECT r.*, s.first_name, s.last_name, s.year_level, s.class_group, s.diagnoses,
           t.name as teacher_name
    FROM reports r
    JOIN students s ON r.student_id = s.id
    JOIN teachers t ON r.teacher_id = t.id
    WHERE 1=1
  `
  const params = []

  if (student_id) { query += ' AND r.student_id = ?'; params.push(student_id) }
  if (teacher_id) { query += ' AND r.teacher_id = ?'; params.push(teacher_id) }
  if (term) { query += ' AND r.term = ?'; params.push(term) }
  if (year) { query += ' AND r.year = ?'; params.push(year) }
  if (status) { query += ' AND r.status = ?'; params.push(status) }
  if (report_type) { query += ' AND r.report_type = ?'; params.push(report_type) }
  if (class_group) { query += ' AND s.class_group = ?'; params.push(class_group) }

  query += ' ORDER BY r.created_at DESC'

  const reports = db.prepare(query).all(...params)
  res.json(reports.map(r => ({
    ...r,
    diagnoses: JSON.parse(r.diagnoses || '[]'),
    edit_diff: JSON.parse(r.edit_diff || '{}'),
    curriculum_summary: JSON.parse(r.curriculum_summary || '{}'),
  })))
})

// Get single report
router.get('/:id', (req, res) => {
  const db = getDb()
  const report = db.prepare(`
    SELECT r.*, s.first_name, s.last_name, s.year_level, s.class_group, s.diagnoses,
           s.effective_strategies, s.accommodations, s.learning_preferences,
           t.name as teacher_name
    FROM reports r
    JOIN students s ON r.student_id = s.id
    JOIN teachers t ON r.teacher_id = t.id
    WHERE r.id = ?
  `).get(req.params.id)

  if (!report) return res.status(404).json({ error: 'Report not found' })

  res.json({
    ...report,
    diagnoses: JSON.parse(report.diagnoses || '[]'),
    effective_strategies: JSON.parse(report.effective_strategies || '[]'),
    learning_preferences: JSON.parse(report.learning_preferences || '{}'),
    edit_diff: JSON.parse(report.edit_diff || '{}'),
    curriculum_summary: JSON.parse(report.curriculum_summary || '{}'),
  })
})

// Generate reports (batch)
router.post('/generate', async (req, res) => {
  try {
    const { student_ids, report_type, term, year } = req.body

    if (!student_ids?.length || !report_type || !term || !year) {
      return res.status(400).json({ error: 'Missing required fields: student_ids, report_type, term, year' })
    }

    const results = await generateBatchReports(student_ids, report_type, term, year)
    res.json({ reports: results, total: results.length })
  } catch (error) {
    console.error('Report generation error:', error)
    res.status(500).json({ error: 'Failed to generate reports', detail: error.message })
  }
})

// Update report (teacher edits)
router.patch('/:id', (req, res) => {
  const db = getDb()
  const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id)
  if (!report) return res.status(404).json({ error: 'Report not found' })

  const { teacher_edited_content, status } = req.body

  const updates = []
  const params = []

  if (teacher_edited_content !== undefined) {
    updates.push('teacher_edited_content = ?')
    params.push(teacher_edited_content)

    // Compute and store diff
    const diff = computeEditDiff(report.generated_content, teacher_edited_content)
    updates.push('edit_diff = ?')
    params.push(JSON.stringify(diff))
    updates.push('edit_distance_score = ?')
    params.push(diff.edit_rate)
  }

  if (status) {
    updates.push('status = ?')
    params.push(status)
  }

  updates.push('updated_at = CURRENT_TIMESTAMP')
  params.push(req.params.id)

  db.prepare(`UPDATE reports SET ${updates.join(', ')} WHERE id = ?`).run(...params)

  const updated = db.prepare(`
    SELECT r.*, s.first_name, s.last_name, s.diagnoses, t.name as teacher_name
    FROM reports r JOIN students s ON r.student_id = s.id JOIN teachers t ON r.teacher_id = t.id
    WHERE r.id = ?
  `).get(req.params.id)

  res.json({
    ...updated,
    diagnoses: JSON.parse(updated.diagnoses || '[]'),
    edit_diff: JSON.parse(updated.edit_diff || '{}'),
  })
})

// Finalise report
router.post('/:id/finalise', (req, res) => {
  const db = getDb()
  db.prepare("UPDATE reports SET status = 'finalised', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(req.params.id)
  res.json({ message: 'Report finalised' })
})

// Generate PDF
router.get('/:id/pdf', async (req, res) => {
  try {
    const pdf = await generateReportPDF(req.params.id)
    const db = getDb()
    const report = db.prepare(`
      SELECT r.report_type, r.term, r.year, s.first_name, s.last_name
      FROM reports r JOIN students s ON r.student_id = s.id WHERE r.id = ?
    `).get(req.params.id)

    const filename = `${report.first_name}_${report.last_name}_${report.report_type}_T${report.term}_${report.year}.pdf`

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(pdf)
  } catch (error) {
    console.error('PDF generation error:', error)
    res.status(500).json({ error: 'Failed to generate PDF', detail: error.message })
  }
})

// Batch PDF download
router.post('/batch-pdf', async (req, res) => {
  try {
    const { report_ids } = req.body
    if (!report_ids?.length) {
      return res.status(400).json({ error: 'No report IDs provided' })
    }

    const pdf = await generateBatchPDF(report_ids)
    const db = getDb()
    const firstReport = db.prepare(`
      SELECT r.report_type, r.term, r.year, s.class_group
      FROM reports r JOIN students s ON r.student_id = s.id WHERE r.id = ?
    `).get(report_ids[0])

    const filename = `${firstReport.class_group || 'batch'}_${firstReport.report_type}_T${firstReport.term}_${firstReport.year}.pdf`

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(pdf)
  } catch (error) {
    console.error('Batch PDF error:', error)
    res.status(500).json({ error: 'Failed to generate batch PDF', detail: error.message })
  }
})

export default router
