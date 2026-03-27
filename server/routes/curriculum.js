import { Router } from 'express'
import { getDb } from '../db/database.js'

const router = Router()

router.get('/', (req, res) => {
  const db = getDb()
  const { kla, year_level, strand } = req.query

  let query = 'SELECT * FROM curriculum_outcomes WHERE 1=1'
  const params = []

  if (kla) { query += ' AND kla = ?'; params.push(kla) }
  if (year_level) { query += ' AND year_level = ?'; params.push(year_level) }
  if (strand) { query += ' AND strand = ?'; params.push(strand) }

  query += ' ORDER BY kla, outcome_code'
  const outcomes = db.prepare(query).all(...params)
  res.json(outcomes)
})

// Get coverage summary — how many times each outcome has been addressed
router.get('/coverage', (req, res) => {
  const db = getDb()
  const { year_level, class_group } = req.query

  // Get all outcomes for the year level
  const outcomes = db.prepare(
    'SELECT * FROM curriculum_outcomes WHERE year_level = ? ORDER BY kla, outcome_code'
  ).all(year_level || 3)

  // Get all student lesson entries for this class
  let entryQuery = `
    SELECT sle.curriculum_outcomes
    FROM student_lesson_entries sle
    JOIN lessons l ON sle.lesson_id = l.id
    WHERE l.year_level = ?
  `
  const params = [year_level || 3]

  if (class_group) {
    entryQuery += ' AND l.class_group = ?'
    params.push(class_group)
  }

  const entries = db.prepare(entryQuery).all(...params)

  // Count occurrences
  const counts = {}
  for (const entry of entries) {
    const codes = JSON.parse(entry.curriculum_outcomes || '[]')
    for (const code of codes) {
      counts[code] = (counts[code] || 0) + 1
    }
  }

  // Also count from lesson-level outcomes
  let lessonQuery = `
    SELECT curriculum_outcomes_addressed
    FROM lessons WHERE year_level = ?
  `
  const lessonParams = [year_level || 3]
  if (class_group) {
    lessonQuery += ' AND class_group = ?'
    lessonParams.push(class_group)
  }

  const lessons = db.prepare(lessonQuery).all(...lessonParams)
  for (const lesson of lessons) {
    const codes = JSON.parse(lesson.curriculum_outcomes_addressed || '[]')
    for (const code of codes) {
      if (!counts[code]) counts[code] = 0
      counts[code]++
    }
  }

  res.json({
    outcomes: outcomes.map(o => ({
      ...o,
      times_addressed: counts[o.outcome_code] || 0,
    })),
    summary: {
      total: outcomes.length,
      addressed: Object.keys(counts).length,
      not_addressed: outcomes.length - Object.keys(counts).filter(c => outcomes.some(o => o.outcome_code === c)).length,
    }
  })
})

export default router
