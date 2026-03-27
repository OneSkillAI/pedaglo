import { GoogleGenerativeAI } from '@google/generative-ai'
import { getDb } from '../db/database.js'
import {
  getSchoolContext,
  getStudentInsights,
} from './memory-manager.js'

const MODEL_NAME = 'gemini-2.5-flash-lite'

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  return new GoogleGenerativeAI(apiKey)
}

function getStudentLessonData(studentId, term, year) {
  const db = getDb()

  // Get all lesson entries for this student in the given period
  const entries = db.prepare(`
    SELECT sle.*, l.date, l.subject, l.period_or_time, l.ai_summary,
           t.name as teacher_name
    FROM student_lesson_entries sle
    JOIN lessons l ON sle.lesson_id = l.id
    JOIN teachers t ON l.teacher_id = t.id
    WHERE sle.student_id = ?
    ORDER BY l.date ASC
  `).all(studentId)

  // Group by subject
  const bySubject = {}
  for (const e of entries) {
    if (!bySubject[e.subject]) bySubject[e.subject] = []
    bySubject[e.subject].push(e)
  }

  return { entries, bySubject }
}

function getCurriculumData(studentId, yearLevel) {
  const db = getDb()

  // All outcomes for this year level
  const allOutcomes = db.prepare(
    'SELECT * FROM curriculum_outcomes WHERE year_level = ? ORDER BY kla, outcome_code'
  ).all(yearLevel)

  // Outcomes this student has been exposed to
  const studentEntries = db.prepare(
    'SELECT curriculum_outcomes FROM student_lesson_entries WHERE student_id = ?'
  ).all(studentId)

  const addressedCodes = new Set()
  for (const e of studentEntries) {
    for (const code of JSON.parse(e.curriculum_outcomes || '[]')) {
      addressedCodes.add(code)
    }
  }

  const addressed = allOutcomes.filter(o => addressedCodes.has(o.outcome_code))
  const gaps = allOutcomes.filter(o => !addressedCodes.has(o.outcome_code))

  return { allOutcomes, addressed, gaps }
}

function buildReportPrompt(student, reportType, term, year) {
  const prefs = JSON.parse(student.learning_preferences || '{}')
  const strategies = JSON.parse(student.effective_strategies || '[]')
  const diagnoses = JSON.parse(student.diagnoses || '[]')

  const nameKey = `${student.first_name.toLowerCase()}_${student.last_name.toLowerCase().replace("'", '')}`
  const memoryFile = getStudentInsights(nameKey)
  const schoolContext = getSchoolContext()
  const lessonData = getStudentLessonData(student.id, term, year)
  const currData = getCurriculumData(student.id, student.year_level)

  // Format lesson data by subject
  let lessonDataText = ''
  for (const [subject, entries] of Object.entries(lessonData.bySubject)) {
    lessonDataText += `\n### ${subject}\n`
    for (const e of entries) {
      lessonDataText += `- ${e.date} (${e.teacher_name}): ${e.activities || 'Present in lesson'}${e.engagement_notes ? ` | Engagement: ${e.engagement_notes}` : ''}${e.strategies_used ? ` | Strategies: ${e.strategies_used}` : ''}\n`
    }
  }

  const addressedText = currData.addressed.map(o => `${o.outcome_code}: ${o.outcome_description} (${o.kla})`).join('\n')
  const gapsText = currData.gaps.slice(0, 20).map(o => `${o.outcome_code}: ${o.outcome_description} (${o.kla})`).join('\n')

  return `You are an expert Australian educator writing a ${reportType.replace('_', ' ')} report for a student at a Queensland international school.

SCHOOL CONTEXT:
${schoolContext.substring(0, 2000)}

STUDENT PROFILE:
- Name: ${student.first_name} ${student.last_name}
- Year Level: ${student.year_level}
- Class: ${student.class_group}
- Diagnoses: ${diagnoses.length ? diagnoses.join(', ') : 'None'}
- Known Learning Preferences: ${JSON.stringify(prefs)}
- Known Effective Strategies: ${strategies.map(s => typeof s === 'string' ? s : s.strategy).join('; ') || 'None recorded'}
- Accommodations: ${student.accommodations || 'None'}

STUDENT MEMORY FILE:
${memoryFile ? memoryFile.substring(0, 2000) : 'No accumulated insights yet.'}

PERIOD: Term ${term}, ${year}

LESSON DATA FOR THIS STUDENT:
${lessonDataText || 'No lesson data available for this period.'}

CURRICULUM OUTCOMES ADDRESSED:
${addressedText || 'None recorded.'}

CURRICULUM GAPS (outcomes NOT yet addressed):
${gapsText || 'None — all outcomes covered.'}

TASK: Write a ${reportType.replace('_', ' ')} report following these guidelines:

${reportType === 'progress' ? `
- Warm, encouraging tone suitable for parents
- Organised by KLA (subject area)
- Reference specific activities and achievements from the lesson data
- Note areas of growth and areas for continued development
- Include personalised observations that show the teacher knows this child
- For neurodiverse students, frame accommodations positively (what's working, how they're thriving)
- Draw on the student memory file for deeper personalisation
- 300-500 words total` : ''}
${reportType === 'end_of_term' ? `
- More comprehensive than a progress report
- Include social and emotional development alongside academics
- Reference specific moments from lessons that demonstrate growth
- Include curriculum outcome references where relevant
- 500-800 words total` : ''}
${reportType === 'handover' ? `
- Written for the receiving teacher, not parents
- Direct and practical — what does the next teacher NEED to know
- Include: effective strategies, triggers to avoid, learning strengths, academic level, social dynamics, what motivates this student
- Be specific — "${student.first_name} responds well to..." not "${student.first_name} needs support sometimes"
- Draw heavily on the student memory file
- 400-600 words total` : ''}

IMPORTANT:
- Use Australian English (colour, behaviour, organised, recognised)
- Reference actual activities from the lesson data, not generic statements
- Never fabricate activities or achievements that aren't in the data
- If data is limited, say so honestly rather than padding
- Use ${student.first_name}'s first name throughout
- Follow the school context guidelines for tone and language
- Return ONLY the report text — no JSON, no headers, no explanations`
}

export async function generateReport(studentId, reportType, term, year) {
  const db = getDb()
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId)
  if (!student) throw new Error('Student not found')

  // Get active prompt version
  const promptVersion = db.prepare(
    "SELECT * FROM prompt_versions WHERE prompt_type = 'report_generation' AND is_active = 1"
  ).get()

  const prompt = buildReportPrompt(student, reportType, term, year)

  const genai = getGenAI()
  if (!genai) {
    return {
      studentId,
      content: `[API unavailable — sample report for ${student.first_name} ${student.last_name}]\n\nThis is a placeholder report. Configure the Gemini API key to generate real reports.`,
      promptVersion: promptVersion?.version_number || 1,
      cached: true,
    }
  }

  try {
    const model = genai.getGenerativeModel({ model: MODEL_NAME })
    const result = await model.generateContent(prompt)
    const content = result.response.text().trim()

    return {
      studentId,
      content,
      promptVersion: promptVersion?.version_number || 1,
      cached: false,
    }
  } catch (error) {
    console.error(`Report generation error for student ${studentId}:`, error.message)
    return {
      studentId,
      content: `[Generation failed: ${error.message}]\n\nPlease try again or check your API configuration.`,
      promptVersion: promptVersion?.version_number || 1,
      cached: true,
    }
  }
}

export async function generateBatchReports(studentIds, reportType, term, year, onProgress) {
  const db = getDb()
  const results = []

  for (let i = 0; i < studentIds.length; i++) {
    const studentId = studentIds[i]
    const student = db.prepare('SELECT first_name, last_name FROM students WHERE id = ?').get(studentId)

    if (onProgress) onProgress({ current: i + 1, total: studentIds.length, studentName: `${student.first_name} ${student.last_name}` })

    const generated = await generateReport(studentId, reportType, term, year)

    // Save as draft
    const existing = db.prepare(
      'SELECT id FROM reports WHERE student_id = ? AND term = ? AND year = ? AND report_type = ?'
    ).get(studentId, term, year, reportType)

    if (existing) {
      db.prepare(`
        UPDATE reports SET generated_content = ?, prompt_version_used = ?, status = 'draft', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(generated.content, `v${generated.promptVersion}`, existing.id)
      results.push({ ...generated, reportId: existing.id, updated: true })
    } else {
      // Get the primary teacher for this student's class
      const student_full = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId)
      const teacher = db.prepare(
        "SELECT id FROM teachers WHERE role = 'Classroom Teacher' LIMIT 1"
      ).get()

      const insert = db.prepare(`
        INSERT INTO reports (student_id, teacher_id, term, year, report_type, generated_content, prompt_version_used, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'draft')
      `).run(studentId, teacher?.id || 1, term, year, reportType, generated.content, `v${generated.promptVersion}`)

      results.push({ ...generated, reportId: insert.lastInsertRowid, updated: false })
    }
  }

  return results
}

export function computeEditDiff(original, edited) {
  if (!original || !edited) return { edit_rate: 0, additions: [], deletions: [], structural_changes: false, tone_changes: [], word_count_change: 0 }

  const origWords = original.split(/\s+/)
  const editWords = edited.split(/\s+/)

  const origSentences = original.split(/[.!?]+/).map(s => s.trim()).filter(Boolean)
  const editSentences = edited.split(/[.!?]+/).map(s => s.trim()).filter(Boolean)

  // Simple edit distance approximation
  const origSet = new Set(origSentences)
  const editSet = new Set(editSentences)

  const deletions = origSentences.filter(s => !editSet.has(s)).slice(0, 5).map(s => s.substring(0, 100))
  const additions = editSentences.filter(s => !origSet.has(s)).slice(0, 5).map(s => s.substring(0, 100))

  const totalSentences = Math.max(origSentences.length, editSentences.length)
  const changedSentences = deletions.length + additions.length
  const editRate = totalSentences > 0 ? changedSentences / (totalSentences * 2) : 0

  // Detect structural changes (paragraph count changed significantly)
  const origParas = original.split(/\n\n+/).length
  const editParas = edited.split(/\n\n+/).length
  const structuralChanges = Math.abs(origParas - editParas) > 2

  return {
    edit_rate: Math.min(editRate, 1),
    additions,
    deletions,
    structural_changes: structuralChanges,
    tone_changes: [],
    word_count_change: editWords.length - origWords.length,
  }
}
