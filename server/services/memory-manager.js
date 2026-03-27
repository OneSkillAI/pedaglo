import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MEMORY_DIR = path.join(__dirname, '..', 'memory')

export function getSchoolContext() {
  const filePath = path.join(MEMORY_DIR, 'school-context.md')
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : ''
}

export function getStudentInsights(studentIdentifier) {
  // Try both formats: student_id.md and name-based files
  const dir = path.join(MEMORY_DIR, 'student-insights')
  if (!fs.existsSync(dir)) return ''

  // Try direct filename match
  const directPath = path.join(dir, `${studentIdentifier}.md`)
  if (fs.existsSync(directPath)) return fs.readFileSync(directPath, 'utf-8')

  // Try searching by filename pattern
  const files = fs.readdirSync(dir)
  const match = files.find(f =>
    f.toLowerCase().includes(String(studentIdentifier).toLowerCase())
  )
  if (match) return fs.readFileSync(path.join(dir, match), 'utf-8')

  return ''
}

export function getTeachingStrategies() {
  const filePath = path.join(MEMORY_DIR, 'teaching-strategies.md')
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : ''
}

export function getActivePrompt(promptType) {
  const dir = path.join(MEMORY_DIR, 'prompt-versions')
  if (!fs.existsSync(dir)) return ''

  const files = fs.readdirSync(dir)
    .filter(f => f.startsWith(promptType.replace('_', '-')))
    .sort()

  // Return the highest version
  if (files.length === 0) return ''
  const latest = files[files.length - 1]
  return fs.readFileSync(path.join(dir, latest), 'utf-8')
}

export function getPromptChangelog() {
  const filePath = path.join(MEMORY_DIR, 'prompt-changelog.md')
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : ''
}

export function listStudentInsightFiles() {
  const dir = path.join(MEMORY_DIR, 'student-insights')
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter(f => f.endsWith('.md'))
}

// Write operations — triggered after transcript approval
export function appendStudentInsights(studentIdentifier, newContent) {
  const dir = path.join(MEMORY_DIR, 'student-insights')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

  const filePath = path.join(dir, `${studentIdentifier}.md`)
  const timestamp = new Date().toISOString().split('T')[0]

  const append = `\n\n---\n*Auto-appended on ${timestamp}:*\n${newContent}\n`

  if (fs.existsSync(filePath)) {
    fs.appendFileSync(filePath, append, 'utf-8')
  } else {
    fs.writeFileSync(filePath, `# ${studentIdentifier} — Student Insights\n${append}`, 'utf-8')
  }
}

export function updateTeachingStrategies(newContent) {
  const filePath = path.join(MEMORY_DIR, 'teaching-strategies.md')
  const timestamp = new Date().toISOString().split('T')[0]
  const append = `\n\n---\n*Auto-updated on ${timestamp}:*\n${newContent}\n`
  fs.appendFileSync(filePath, append, 'utf-8')
}
