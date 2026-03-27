import { Router } from 'express'
import { getDb } from '../db/database.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MEMORY_DIR = path.join(__dirname, '..', 'memory')

const router = Router()

// ── Teachers CRUD ──

router.post('/teachers', (req, res) => {
  const db = getDb()
  const { name, email, role, year_levels, subjects } = req.body
  if (!name || !role) return res.status(400).json({ error: 'Missing name or role' })

  const result = db.prepare(
    'INSERT INTO teachers (name, email, role, year_levels, subjects) VALUES (?, ?, ?, ?, ?)'
  ).run(name, email || null, role, JSON.stringify(year_levels || []), JSON.stringify(subjects || []))

  res.json({ id: result.lastInsertRowid, message: 'Teacher created' })
})

router.put('/teachers/:id', (req, res) => {
  const db = getDb()
  const { name, email, role, year_levels, subjects } = req.body
  db.prepare(
    'UPDATE teachers SET name = ?, email = ?, role = ?, year_levels = ?, subjects = ? WHERE id = ?'
  ).run(name, email, role, JSON.stringify(year_levels || []), JSON.stringify(subjects || []), req.params.id)
  res.json({ message: 'Teacher updated' })
})

router.delete('/teachers/:id', (req, res) => {
  const db = getDb()
  db.prepare('DELETE FROM teachers WHERE id = ?').run(req.params.id)
  res.json({ message: 'Teacher deleted' })
})

// ── Students CRUD ──

router.post('/students', (req, res) => {
  const db = getDb()
  const { first_name, last_name, year_level, class_group, diagnoses, accommodations, notes } = req.body
  if (!first_name || !last_name || !year_level || !class_group) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  const result = db.prepare(`
    INSERT INTO students (first_name, last_name, year_level, class_group, diagnoses, accommodations, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(first_name, last_name, year_level, class_group, JSON.stringify(diagnoses || []), accommodations || '', notes || '')

  res.json({ id: result.lastInsertRowid, message: 'Student created' })
})

router.put('/students/:id', (req, res) => {
  const db = getDb()
  const { first_name, last_name, year_level, class_group, diagnoses, accommodations, notes } = req.body
  db.prepare(`
    UPDATE students SET first_name = ?, last_name = ?, year_level = ?, class_group = ?,
      diagnoses = ?, accommodations = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(first_name, last_name, year_level, class_group, JSON.stringify(diagnoses || []), accommodations || '', notes || '', req.params.id)
  res.json({ message: 'Student updated' })
})

router.delete('/students/:id', (req, res) => {
  const db = getDb()
  // Check for associated data
  const lessons = db.prepare('SELECT COUNT(*) as count FROM student_lesson_entries WHERE student_id = ?').get(req.params.id).count
  const reports = db.prepare('SELECT COUNT(*) as count FROM reports WHERE student_id = ?').get(req.params.id).count

  db.prepare('DELETE FROM student_lesson_entries WHERE student_id = ?').run(req.params.id)
  db.prepare('DELETE FROM reports WHERE student_id = ?').run(req.params.id)
  db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id)
  res.json({ message: 'Student deleted', associated_data_removed: { lessons, reports } })
})

// ── CSV Import ──

router.post('/students/import', (req, res) => {
  const db = getDb()
  const { students } = req.body
  if (!students || !Array.isArray(students)) return res.status(400).json({ error: 'Missing students array' })

  const insertStmt = db.prepare(`
    INSERT INTO students (first_name, last_name, year_level, class_group, diagnoses, accommodations, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const updateStmt = db.prepare(`
    UPDATE students SET year_level = ?, class_group = ?, diagnoses = ?, accommodations = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `)

  let created = 0, updated = 0, errors = []

  for (const s of students) {
    try {
      if (!s.first_name || !s.last_name || !s.year_level || !s.class_group) {
        errors.push(`Missing required fields for ${s.first_name || '?'} ${s.last_name || '?'}`)
        continue
      }

      // Check if student exists
      const existing = db.prepare(
        'SELECT id FROM students WHERE first_name = ? AND last_name = ? AND year_level = ?'
      ).get(s.first_name, s.last_name, s.year_level)

      const diagnoses = typeof s.diagnoses === 'string'
        ? JSON.stringify(s.diagnoses.split(',').map(d => d.trim()).filter(Boolean))
        : JSON.stringify(s.diagnoses || [])

      if (existing) {
        updateStmt.run(s.year_level, s.class_group, diagnoses, s.accommodations || '', s.notes || '', existing.id)
        updated++
      } else {
        insertStmt.run(s.first_name, s.last_name, s.year_level, s.class_group, diagnoses, s.accommodations || '', s.notes || '')
        created++
      }
    } catch (err) {
      errors.push(`Error importing ${s.first_name} ${s.last_name}: ${err.message}`)
    }
  }

  res.json({ created, updated, errors, total: students.length })
})

// ── School Settings ──

router.get('/settings', (req, res) => {
  const db = getDb()
  const school = db.prepare('SELECT * FROM school LIMIT 1').get()
  res.json(school || { name: '', state: 'QLD', curriculum_framework: 'Australian Curriculum v9' })
})

router.put('/settings', (req, res) => {
  const db = getDb()
  const { name, state, curriculum_framework } = req.body
  const existing = db.prepare('SELECT id FROM school LIMIT 1').get()
  if (existing) {
    db.prepare('UPDATE school SET name = ?, state = ?, curriculum_framework = ? WHERE id = ?')
      .run(name, state, curriculum_framework, existing.id)
  } else {
    db.prepare('INSERT INTO school (name, state, curriculum_framework) VALUES (?, ?, ?)')
      .run(name, state, curriculum_framework)
  }
  res.json({ message: 'Settings updated' })
})

// ── Memory file write endpoints ──

router.put('/memory/school-context', (req, res) => {
  const { content } = req.body
  if (content === undefined) return res.status(400).json({ error: 'Missing content' })
  fs.writeFileSync(path.join(MEMORY_DIR, 'school-context.md'), content, 'utf-8')
  res.json({ message: 'School context updated' })
})

router.put('/memory/teaching-strategies', (req, res) => {
  const { content } = req.body
  if (content === undefined) return res.status(400).json({ error: 'Missing content' })
  fs.writeFileSync(path.join(MEMORY_DIR, 'teaching-strategies.md'), content, 'utf-8')
  res.json({ message: 'Teaching strategies updated' })
})

router.put('/memory/student/:identifier', (req, res) => {
  const { content } = req.body
  if (content === undefined) return res.status(400).json({ error: 'Missing content' })
  const filePath = path.join(MEMORY_DIR, 'student-insights', `${req.params.identifier}.md`)
  fs.writeFileSync(filePath, content, 'utf-8')
  res.json({ message: 'Student insights updated' })
})

export default router
