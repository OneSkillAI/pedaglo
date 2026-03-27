import { Router } from 'express'
import { getDb } from '../db/database.js'

const router = Router()

router.get('/', (req, res) => {
  const db = getDb()
  const { teacher_id, year_level, class_group, subject, limit } = req.query

  let query = `
    SELECT l.*, t.name as teacher_name
    FROM lessons l
    JOIN teachers t ON l.teacher_id = t.id
    WHERE 1=1
  `
  const params = []

  if (teacher_id) { query += ' AND l.teacher_id = ?'; params.push(teacher_id) }
  if (year_level) { query += ' AND l.year_level = ?'; params.push(year_level) }
  if (class_group) { query += ' AND l.class_group = ?'; params.push(class_group) }
  if (subject) { query += ' AND l.subject = ?'; params.push(subject) }

  query += ' ORDER BY l.date DESC'
  if (limit) { query += ' LIMIT ?'; params.push(parseInt(limit)) }

  const lessons = db.prepare(query).all(...params)
  res.json(lessons.map(l => ({
    ...l,
    topics_covered: JSON.parse(l.topics_covered || '[]'),
    curriculum_outcomes_addressed: JSON.parse(l.curriculum_outcomes_addressed || '[]'),
    lesson_review: JSON.parse(l.lesson_review || '{}'),
  })))
})

router.get('/:id', (req, res) => {
  const db = getDb()
  const lesson = db.prepare(`
    SELECT l.*, t.name as teacher_name
    FROM lessons l
    JOIN teachers t ON l.teacher_id = t.id
    WHERE l.id = ?
  `).get(req.params.id)

  if (!lesson) return res.status(404).json({ error: 'Lesson not found' })

  const entries = db.prepare(`
    SELECT sle.*, s.first_name, s.last_name, s.diagnoses
    FROM student_lesson_entries sle
    JOIN students s ON sle.student_id = s.id
    WHERE sle.lesson_id = ?
  `).all(req.params.id)

  res.json({
    ...lesson,
    topics_covered: JSON.parse(lesson.topics_covered || '[]'),
    curriculum_outcomes_addressed: JSON.parse(lesson.curriculum_outcomes_addressed || '[]'),
    lesson_review: JSON.parse(lesson.lesson_review || '{}'),
    student_entries: entries.map(e => ({
      ...e,
      diagnoses: JSON.parse(e.diagnoses || '[]'),
      curriculum_outcomes: JSON.parse(e.curriculum_outcomes || '[]'),
    })),
  })
})

export default router
