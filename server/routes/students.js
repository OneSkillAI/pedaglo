import { Router } from 'express'
import { getDb } from '../db/database.js'
import { getStudentInsights } from '../services/memory-manager.js'

const router = Router()

function parseStudent(s) {
  return {
    ...s,
    diagnoses: JSON.parse(s.diagnoses || '[]'),
    learning_preferences: JSON.parse(s.learning_preferences || '{}'),
    engagement_patterns: JSON.parse(s.engagement_patterns || '{}'),
    effective_strategies: JSON.parse(s.effective_strategies || '[]'),
  }
}

router.get('/', (req, res) => {
  const db = getDb()
  const { year_level, class_group, search, diagnosis } = req.query

  let query = 'SELECT * FROM students WHERE 1=1'
  const params = []

  if (year_level) {
    query += ' AND year_level = ?'
    params.push(year_level)
  }
  if (class_group) {
    query += ' AND class_group = ?'
    params.push(class_group)
  }
  if (search) {
    query += ' AND (first_name LIKE ? OR last_name LIKE ?)'
    params.push(`%${search}%`, `%${search}%`)
  }
  if (diagnosis) {
    query += ' AND diagnoses LIKE ?'
    params.push(`%${diagnosis}%`)
  }

  query += ' ORDER BY first_name'
  const students = db.prepare(query).all(...params)
  res.json(students.map(parseStudent))
})

router.get('/:id', (req, res) => {
  const db = getDb()
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id)
  if (!student) return res.status(404).json({ error: 'Student not found' })

  // Get lesson entries with lesson details
  const lessonEntries = db.prepare(`
    SELECT sle.*, l.date, l.subject, l.period_or_time, l.ai_summary, l.inclusivity_score,
           t.name as teacher_name
    FROM student_lesson_entries sle
    JOIN lessons l ON sle.lesson_id = l.id
    JOIN teachers t ON l.teacher_id = t.id
    WHERE sle.student_id = ?
    ORDER BY l.date DESC
  `).all(req.params.id)

  // Get curriculum outcomes this student has been exposed to
  const outcomes = db.prepare(`
    SELECT sle.curriculum_outcomes
    FROM student_lesson_entries sle
    WHERE sle.student_id = ?
  `).all(req.params.id)

  // Flatten and count outcome occurrences
  const outcomeCounts = {}
  for (const entry of outcomes) {
    const codes = JSON.parse(entry.curriculum_outcomes || '[]')
    for (const code of codes) {
      outcomeCounts[code] = (outcomeCounts[code] || 0) + 1
    }
  }

  // Get the student's memory file
  const nameKey = `${student.first_name.toLowerCase()}_${student.last_name.toLowerCase().replace("'", '')}`
  const memoryFile = getStudentInsights(nameKey)

  res.json({
    ...parseStudent(student),
    lesson_entries: lessonEntries.map(e => ({
      ...e,
      curriculum_outcomes: JSON.parse(e.curriculum_outcomes || '[]'),
    })),
    curriculum_progress: outcomeCounts,
    memory_file: memoryFile,
  })
})

router.patch('/:id', (req, res) => {
  const db = getDb()
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id)
  if (!student) return res.status(404).json({ error: 'Student not found' })

  const updatable = ['notes', 'accommodations']
  const jsonUpdatable = ['learning_preferences', 'engagement_patterns', 'effective_strategies', 'diagnoses']

  const sets = []
  const params = []

  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      sets.push(`${field} = ?`)
      params.push(req.body[field])
    }
  }

  for (const field of jsonUpdatable) {
    if (req.body[field] !== undefined) {
      sets.push(`${field} = ?`)
      params.push(JSON.stringify(req.body[field]))
    }
  }

  if (sets.length === 0) return res.status(400).json({ error: 'No valid fields to update' })

  sets.push('updated_at = CURRENT_TIMESTAMP')
  params.push(req.params.id)

  db.prepare(`UPDATE students SET ${sets.join(', ')} WHERE id = ?`).run(...params)

  const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id)
  res.json(parseStudent(updated))
})

export default router
