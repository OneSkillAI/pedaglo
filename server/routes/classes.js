import { Router } from 'express'
import { getDb } from '../db/database.js'

const router = Router()

router.get('/:classGroup/insights', (req, res) => {
  const db = getDb()
  const classGroup = req.params.classGroup

  // Get students in class
  const students = db.prepare(
    'SELECT * FROM students WHERE class_group = ? ORDER BY last_name, first_name'
  ).all(classGroup)

  // Get lessons for this class
  const lessons = db.prepare(
    'SELECT * FROM lessons WHERE class_group = ? ORDER BY date DESC'
  ).all(classGroup)

  // Get student lesson entries for mention tracking
  const entries = db.prepare(`
    SELECT sle.*, l.date, l.subject, l.teacher_id, t.name as teacher_name
    FROM student_lesson_entries sle
    JOIN lessons l ON sle.lesson_id = l.id
    JOIN teachers t ON l.teacher_id = t.id
    WHERE l.class_group = ?
    ORDER BY l.date DESC
  `).all(classGroup)

  // Build per-student engagement data
  const studentInsights = students.map(s => {
    const studentEntries = entries.filter(e => e.student_id === s.id)
    const mentionedEntries = studentEntries.filter(e => e.was_mentioned)

    // Average engagement
    const engagementMap = { high: 4, medium: 3, low: 2, concern: 1 }
    const engagementScores = mentionedEntries
      .filter(e => e.engagement_prediction)
      .map(e => engagementMap[e.engagement_prediction] || 0)
    const avgEngagement = engagementScores.length > 0
      ? engagementScores.reduce((a, b) => a + b, 0) / engagementScores.length
      : null

    const lastMentioned = mentionedEntries.length > 0 ? mentionedEntries[0].date : null

    return {
      ...s,
      diagnoses: JSON.parse(s.diagnoses || '[]'),
      effective_strategies: JSON.parse(s.effective_strategies || '[]'),
      mention_count: mentionedEntries.length,
      total_entries: studentEntries.length,
      avg_engagement: avgEngagement,
      avg_engagement_label: avgEngagement >= 3.5 ? 'high' : avgEngagement >= 2.5 ? 'medium' : avgEngagement >= 1.5 ? 'low' : avgEngagement ? 'concern' : null,
      last_mentioned: lastMentioned,
      recent_strategies: mentionedEntries
        .filter(e => e.strategies_used)
        .flatMap(e => e.strategies_used.split(',').map(s => s.trim()))
        .filter(Boolean)
        .slice(0, 10),
    }
  })

  // Invisible students — not mentioned in recent lessons (last 2 weeks)
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const invisibleStudents = studentInsights.filter(s => {
    if (!s.last_mentioned) return true
    return s.last_mentioned < twoWeeksAgo
  })

  // Reports status
  const reportStats = db.prepare(`
    SELECT status, COUNT(*) as count FROM reports
    WHERE student_id IN (SELECT id FROM students WHERE class_group = ?)
    GROUP BY status
  `).all(classGroup)

  const reportsByStatus = {}
  for (const r of reportStats) reportsByStatus[r.status] = r.count

  // Curriculum coverage for this class
  const yearLevel = students[0]?.year_level || 3
  const totalOutcomes = db.prepare('SELECT COUNT(*) as count FROM curriculum_outcomes WHERE year_level = ?').get(yearLevel).count
  const addressedOutcomes = db.prepare(`
    SELECT COUNT(DISTINCT json_each.value) as count
    FROM lessons, json_each(lessons.curriculum_outcomes_addressed)
    WHERE lessons.class_group = ?
  `).get(classGroup).count

  // Common strategies used
  const allStrategies = {}
  for (const s of studentInsights) {
    for (const strat of s.recent_strategies) {
      allStrategies[strat] = (allStrategies[strat] || 0) + 1
    }
  }

  const commonStrategies = Object.entries(allStrategies)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([strategy, count]) => ({ strategy, count }))

  res.json({
    class_group: classGroup,
    year_level: yearLevel,
    total_students: students.length,
    total_lessons: lessons.length,
    students: studentInsights,
    invisible_students: invisibleStudents,
    curriculum_coverage: {
      total: totalOutcomes,
      addressed: addressedOutcomes,
      percentage: totalOutcomes > 0 ? Math.round(addressedOutcomes / totalOutcomes * 100) : 0,
    },
    reports: {
      draft: reportsByStatus.draft || 0,
      reviewed: reportsByStatus.reviewed || 0,
      finalised: reportsByStatus.finalised || 0,
    },
    common_strategies: commonStrategies,
  })
})

export default router
