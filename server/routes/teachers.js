import { Router } from 'express'
import { getDb } from '../db/database.js'

const router = Router()

router.get('/', (req, res) => {
  const db = getDb()
  const teachers = db.prepare('SELECT * FROM teachers ORDER BY name').all()
  res.json(teachers.map(t => ({
    ...t,
    year_levels: JSON.parse(t.year_levels || '[]'),
    subjects: JSON.parse(t.subjects || '[]'),
  })))
})

router.get('/:id', (req, res) => {
  const db = getDb()
  const teacher = db.prepare('SELECT * FROM teachers WHERE id = ?').get(req.params.id)
  if (!teacher) return res.status(404).json({ error: 'Teacher not found' })

  const lessons = db.prepare(
    'SELECT id, date, subject, year_level, class_group, ai_summary, inclusivity_score FROM lessons WHERE teacher_id = ? ORDER BY date DESC'
  ).all(req.params.id)

  res.json({
    ...teacher,
    year_levels: JSON.parse(teacher.year_levels || '[]'),
    subjects: JSON.parse(teacher.subjects || '[]'),
    lessons,
  })
})

export default router
