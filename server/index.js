import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fs from 'fs'
import { execSync } from 'child_process'
import { fileURLToPath } from 'url'
import path from 'path'
import { getDb, closeDb } from './db/database.js'
import teachersRouter from './routes/teachers.js'
import studentsRouter from './routes/students.js'
import lessonsRouter from './routes/lessons.js'
import curriculumRouter from './routes/curriculum.js'
import memoryRouter from './routes/memory.js'
import transcriptRouter from './routes/transcript.js'
import reportsRouter from './routes/reports.js'
import autoResearchRouter from './routes/auto-research.js'
import strategiesRouter from './routes/strategies.js'
import adminRouter from './routes/admin.js'
import classesRouter from './routes/classes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

dotenv.config({ path: path.resolve(__dirname, '..', '.env') })

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '5mb' }))

// Initialize database and auto-seed if empty
;(function autoSeed() {
  const db = getDb()
  const hasData = db.prepare('SELECT COUNT(*) as c FROM students').get().c > 0
  if (hasData) return

  closeDb()
  console.log('Empty database — seeding demo data...')
  const seedDir = path.join(__dirname, 'db')
  execSync(`node "${path.join(seedDir, 'seed.js')}"`, { stdio: 'inherit' })
  execSync(`node "${path.join(seedDir, 'seed-phase2.js')}"`, { stdio: 'inherit' })
  execSync(`node "${path.join(seedDir, 'seed-phase3.js')}"`, { stdio: 'inherit' })
  execSync(`node "${path.join(seedDir, 'seed-phase4.js')}"`, { stdio: 'inherit' })
  console.log('Demo data seeded!')
})()

// Routes
app.use('/api/teachers', teachersRouter)
app.use('/api/students', studentsRouter)
app.use('/api/lessons', lessonsRouter)
app.use('/api/curriculum', curriculumRouter)
app.use('/api/memory', memoryRouter)
app.use('/api/transcript', transcriptRouter)
app.use('/api/reports', reportsRouter)
app.use('/api/auto-research', autoResearchRouter)
app.use('/api/strategies', strategiesRouter)
app.use('/api/admin', adminRouter)
app.use('/api/classes', classesRouter)

// Dashboard stats
app.get('/api/stats', (req, res) => {
  const db = getDb()
  const students = db.prepare('SELECT COUNT(*) as count FROM students').get().count
  const teachers = db.prepare('SELECT COUNT(*) as count FROM teachers').get().count
  const lessons = db.prepare('SELECT COUNT(*) as count FROM lessons').get().count
  const lessonsThisWeek = db.prepare(
    "SELECT COUNT(*) as count FROM lessons WHERE date >= date('now', '-7 days')"
  ).get().count
  const pendingReports = db.prepare(
    "SELECT COUNT(*) as count FROM reports WHERE status = 'draft'"
  ).get().count

  res.json({ students, teachers, lessons, lessonsThisWeek, pendingReports })
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Serve built frontend in production
const clientDist = path.join(__dirname, '..', 'client', 'dist')
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong' })
})

app.listen(PORT, () => {
  console.log(`Pedaglo server running on http://localhost:${PORT}`)
})
