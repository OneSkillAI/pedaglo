import { Router } from 'express'
import { getDb } from '../db/database.js'

const router = Router()

// Helper: parse category field — supports both legacy single string and JSON array
function parseCategories(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed
    return [String(parsed)]
  } catch {
    return [raw]  // legacy plain string
  }
}

function formatStrategy(s) {
  return {
    ...s,
    categories: parseCategories(s.category),
    source_teachers: JSON.parse(s.source_teachers || '[]'),
    source_students: JSON.parse(s.source_students || '[]'),
  }
}

// List strategies with filters
router.get('/', (req, res) => {
  const db = getDb()
  const { category, search, sort, min_evidence } = req.query

  let query = 'SELECT * FROM strategies WHERE 1=1'
  const params = []

  // Filter: match strategies that contain the category in their JSON array or plain string
  if (category) {
    query += ` AND (category = ? OR category LIKE ? OR category LIKE ? OR category LIKE ?)`
    params.push(category, `["${category}"]`, `["${category}",%`, `%,"${category}"%`)
  }
  if (search) { query += ' AND strategy LIKE ?'; params.push(`%${search}%`) }
  if (min_evidence) { query += ' AND evidence_count >= ?'; params.push(parseInt(min_evidence)) }

  if (sort === 'evidence') query += ' ORDER BY evidence_count DESC'
  else if (sort === 'recent') query += ' ORDER BY last_observed DESC'
  else if (sort === 'confirmed') query += ' ORDER BY teacher_confirmations DESC'
  else query += ' ORDER BY evidence_count DESC'

  const strategies = db.prepare(query).all(...params)
  res.json(strategies.map(formatStrategy))
})

// Teacher confirmation (upvote)
router.post('/:id/confirm', (req, res) => {
  const db = getDb()
  db.prepare('UPDATE strategies SET teacher_confirmations = teacher_confirmations + 1 WHERE id = ?').run(req.params.id)
  const strategy = db.prepare('SELECT * FROM strategies WHERE id = ?').get(req.params.id)
  if (!strategy) return res.status(404).json({ error: 'Strategy not found' })
  res.json(formatStrategy(strategy))
})

// Add new strategy
router.post('/', (req, res) => {
  const db = getDb()
  const { categories, category, strategy, example_context, source_teachers, source_students } = req.body
  // Accept either categories (array) or category (string) for backwards compat
  const cats = categories || (category ? [category] : [])
  if (cats.length === 0 || !strategy) return res.status(400).json({ error: 'Missing categories or strategy' })

  const today = new Date().toISOString().split('T')[0]
  const result = db.prepare(`
    INSERT INTO strategies (category, strategy, example_context, source_teachers, source_students, first_observed, last_observed)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    JSON.stringify(cats), strategy, example_context || null,
    JSON.stringify(source_teachers || []),
    JSON.stringify(source_students || []),
    today, today
  )
  res.json({ id: result.lastInsertRowid, message: 'Strategy added' })
})

// Update strategy
router.patch('/:id', (req, res) => {
  const db = getDb()
  const { categories, category, strategy, example_context } = req.body
  const updates = []
  const params = []

  // Accept either categories (array) or category (string)
  const cats = categories || (category ? [category] : null)
  if (cats) { updates.push('category = ?'); params.push(JSON.stringify(cats)) }
  if (strategy) { updates.push('strategy = ?'); params.push(strategy) }
  if (example_context !== undefined) { updates.push('example_context = ?'); params.push(example_context) }

  if (updates.length === 0) return res.status(400).json({ error: 'No updates provided' })

  params.push(req.params.id)
  db.prepare(`UPDATE strategies SET ${updates.join(', ')} WHERE id = ?`).run(...params)
  res.json({ message: 'Strategy updated' })
})

// Delete strategy
router.delete('/:id', (req, res) => {
  const db = getDb()
  const existing = db.prepare('SELECT id FROM strategies WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Strategy not found' })
  db.prepare('DELETE FROM strategies WHERE id = ?').run(req.params.id)
  res.json({ message: 'Strategy deleted' })
})

export default router
