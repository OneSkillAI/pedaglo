import { GoogleGenerativeAI } from '@google/generative-ai'
import { getDb } from '../db/database.js'
import {
  getSchoolContext,
  getStudentInsights,
  getTeachingStrategies,
  appendStudentInsights,
  updateTeachingStrategies,
} from './memory-manager.js'

const MODEL_NAME = 'gemini-2.5-flash-lite'

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  return new GoogleGenerativeAI(apiKey)
}

function buildPromptContext(teacherId, yearLevel, classGroup) {
  const db = getDb()

  const teacher = db.prepare('SELECT * FROM teachers WHERE id = ?').get(teacherId)
  const students = db.prepare(
    'SELECT * FROM students WHERE year_level = ? AND class_group = ? ORDER BY first_name'
  ).all(yearLevel, classGroup)

  const schoolContext = getSchoolContext()
  const teachingStrategies = getTeachingStrategies()

  // Build student profiles with memory file excerpts
  const studentProfiles = students.map(s => {
    const diagnoses = JSON.parse(s.diagnoses || '[]')
    const prefs = JSON.parse(s.learning_preferences || '{}')
    const strategies = JSON.parse(s.effective_strategies || '[]')
    const patterns = JSON.parse(s.engagement_patterns || '{}')

    // Try to get memory file
    const nameKey = `${s.first_name.toLowerCase()}_${s.last_name.toLowerCase().replace("'", '')}`
    const memoryExcerpt = getStudentInsights(nameKey)

    // Truncate memory to key sections for context window management
    const truncatedMemory = memoryExcerpt
      ? memoryExcerpt.substring(0, 1500) + (memoryExcerpt.length > 1500 ? '\n...(truncated)' : '')
      : 'No memory file yet.'

    return `### ${s.first_name} ${s.last_name}
- Diagnoses: ${diagnoses.length ? diagnoses.join(', ') : 'None'}
- Accommodations: ${s.accommodations || 'None'}
- Learning Preferences: ${JSON.stringify(prefs)}
- Known Effective Strategies: ${strategies.map(st => typeof st === 'string' ? st : st.strategy).join('; ') || 'None recorded'}
- Engagement Patterns: ${JSON.stringify(patterns)}
- Memory File Excerpt: ${truncatedMemory}`
  }).join('\n\n')

  const studentList = students.map(s => `${s.first_name} ${s.last_name}`).join(', ')

  return {
    teacher,
    students,
    studentList,
    studentProfiles,
    schoolContext,
    teachingStrategies,
  }
}

export async function processTranscript({ teacherId, date, periodOrTime, subject, yearLevel, classGroup, rawTranscript }) {
  const context = buildPromptContext(teacherId, yearLevel, classGroup)

  const prompt = `You are an expert Australian educator analysing a lesson transcript from a Queensland international school.

CONTEXT:
- Teacher: ${context.teacher.name} (${subject}, Year ${yearLevel}, ${classGroup})
- Date: ${date}
- Students in this class: ${context.studentList}

SCHOOL CONTEXT:
${context.schoolContext}

KNOWN STUDENT PROFILES:
${context.studentProfiles}

KNOWN TEACHING STRATEGIES:
${context.teachingStrategies.substring(0, 2000)}

TRANSCRIPT:
${rawTranscript}

TASK: Analyse this transcript and return a JSON response with the following structure. Return ONLY valid JSON, no markdown code fences:

{
  "lesson_summary": "2-3 sentence summary of what was taught and key activities",
  "topics_covered": ["topic1", "topic2"],
  "estimated_duration_minutes": 45,
  "curriculum_outcomes": [
    {"code": "AC9...", "description": "...", "confidence": "high|medium|low"}
  ],
  "differentiation_notes": "Description of how teaching was adapted for different learners",
  "student_mentions": [
    {
      "student_name": "FirstName LastName",
      "activities": "What this student was specifically doing",
      "engagement": "Any observations about their engagement/behaviour",
      "strategies_used": "Any specific strategies used for this student",
      "effective_strategy_flag": false,
      "strategy_detail": "",
      "individual_outcomes": [{"code": "...", "description": "..."}],
      "sentiment": "positive|neutral|concern"
    }
  ],
  "class_engagement": "Overall class engagement observations",
  "suggested_profile_updates": [
    {
      "student_name": "FirstName LastName",
      "update_type": "strategy|preference|engagement_pattern",
      "detail": "..."
    }
  ],
  "lesson_review": {
    "per_student": [
      {
        "student_name": "FirstName LastName",
        "predicted_experience": "Based on this student's profile, how they likely experienced this lesson",
        "engagement_prediction": "high|medium|low|concern",
        "evidence": "References from the transcript supporting this assessment",
        "was_mentioned": true,
        "accessibility_match": "How well the lesson format matched their learning needs"
      }
    ],
    "suggestions": [
      {
        "suggestion": "Specific, actionable suggestion for improving inclusivity",
        "affected_students": ["FirstName"],
        "rationale": "Why this would help these specific students",
        "priority": "high|medium|low"
      }
    ],
    "inclusivity_score": 0.75,
    "strengths": ["What the teacher did well for diverse learners"],
    "invisible_students": ["Students not mentioned who may need more direct engagement"]
  }
}

IMPORTANT RULES:
- Only include students who were specifically mentioned or addressed in the transcript under student_mentions
- Include ALL enrolled students under lesson_review.per_student, even those not mentioned
- Map to Australian Curriculum v9 (QLD) outcome codes where confident
- Be conservative with curriculum mapping — only map outcomes you're confident were addressed
- When extracting strategies, focus on what WORKED, not just what was attempted
- Flag any concerns (disengagement, distress, behavioural issues) sensitively
- Use Australian English spelling and terminology
- Frame all lesson review suggestions supportively — "Consider..." not "You should..."
- Reference student memory file insights where relevant
- NEVER fabricate transcript content — only reference what's actually in the transcript
- Return ONLY valid JSON — no markdown, no code fences, no explanation before or after`

  const genai = getGenAI()
  if (!genai) {
    console.log('No Gemini API key — returning sample results')
    return { cached: true, error: 'No API key configured' }
  }

  try {
    const model = genai.getGenerativeModel({ model: MODEL_NAME })
    const result = await model.generateContent(prompt)
    const text = result.response.text()

    // Strip markdown code fences if present
    let cleaned = text.trim()
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
    }

    const parsed = JSON.parse(cleaned)
    return { cached: false, ...parsed }
  } catch (error) {
    console.error('Gemini API error:', error.message)
    return { cached: true, error: error.message }
  }
}

export async function approveTranscriptResults({ teacherId, date, periodOrTime, subject, yearLevel, classGroup, rawTranscript, results }) {
  const db = getDb()

  // Save the lesson
  const lessonResult = db.prepare(`
    INSERT INTO lessons (teacher_id, date, period_or_time, subject, year_level, class_group, raw_transcript, ai_summary, topics_covered, curriculum_outcomes_addressed, differentiation_notes, lesson_review, inclusivity_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    teacherId,
    date,
    periodOrTime,
    subject,
    yearLevel,
    classGroup,
    rawTranscript,
    results.lesson_summary,
    JSON.stringify(results.topics_covered || []),
    JSON.stringify((results.curriculum_outcomes || []).map(o => o.code)),
    results.differentiation_notes,
    JSON.stringify(results.lesson_review || {}),
    results.lesson_review?.inclusivity_score || null
  )

  const lessonId = lessonResult.lastInsertRowid

  // Save student lesson entries
  const students = db.prepare(
    'SELECT * FROM students WHERE year_level = ? AND class_group = ?'
  ).all(yearLevel, classGroup)

  const studentMap = {}
  for (const s of students) {
    studentMap[`${s.first_name} ${s.last_name}`] = s
    studentMap[s.first_name] = s
  }

  const insertEntry = db.prepare(`
    INSERT INTO student_lesson_entries (lesson_id, student_id, was_mentioned, activities, engagement_notes, strategies_used, curriculum_outcomes, predicted_experience, engagement_prediction, ai_extracted)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // Save mentioned students
  for (const mention of (results.student_mentions || [])) {
    const student = studentMap[mention.student_name] || studentMap[mention.student_name?.split(' ')[0]]
    if (!student) continue

    // Find their lesson review entry
    const reviewEntry = (results.lesson_review?.per_student || [])
      .find(r => r.student_name === mention.student_name || r.student_name?.startsWith(student.first_name))

    insertEntry.run(
      lessonId,
      student.id,
      1,
      mention.activities,
      mention.engagement,
      mention.strategies_used,
      JSON.stringify(mention.individual_outcomes || []),
      reviewEntry?.predicted_experience || null,
      reviewEntry?.engagement_prediction || null,
      1
    )
  }

  // Save lesson review entries for non-mentioned students
  for (const reviewEntry of (results.lesson_review?.per_student || [])) {
    const student = studentMap[reviewEntry.student_name] || studentMap[reviewEntry.student_name?.split(' ')[0]]
    if (!student) continue

    // Check if already saved as a mentioned student
    const alreadySaved = (results.student_mentions || [])
      .some(m => m.student_name === reviewEntry.student_name || m.student_name?.startsWith(student.first_name))

    if (!alreadySaved) {
      insertEntry.run(
        lessonId,
        student.id,
        0,
        null,
        null,
        null,
        JSON.stringify([]),
        reviewEntry.predicted_experience,
        reviewEntry.engagement_prediction,
        1
      )
    }
  }

  // Update memory files for suggested profile updates
  for (const update of (results.suggested_profile_updates || [])) {
    const student = studentMap[update.student_name] || studentMap[update.student_name?.split(' ')[0]]
    if (!student) continue

    const nameKey = `${student.first_name.toLowerCase()}_${student.last_name.toLowerCase().replace("'", '')}`
    appendStudentInsights(nameKey, `- [${update.update_type}] ${update.detail} (from ${subject} lesson on ${date})`)
  }

  // Update teaching strategies if new effective strategies were observed
  const effectiveStrategies = (results.student_mentions || [])
    .filter(m => m.effective_strategy_flag)
    .map(m => `- ${m.strategy_detail} (observed for ${m.student_name})`)

  if (effectiveStrategies.length > 0) {
    updateTeachingStrategies(effectiveStrategies.join('\n'))
  }

  return { lessonId, message: 'Lesson saved and memory files updated' }
}
