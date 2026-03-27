import { Router } from 'express'
import { processTranscript, approveTranscriptResults } from '../services/transcript-processor.js'

const router = Router()

// Process a transcript (does NOT save to DB — returns results for review)
router.post('/process', async (req, res) => {
  try {
    const { teacher_id, date, period_or_time, subject, year_level, class_group, raw_transcript } = req.body

    if (!raw_transcript || !teacher_id || !subject) {
      return res.status(400).json({ error: 'Missing required fields: raw_transcript, teacher_id, subject' })
    }

    const results = await processTranscript({
      teacherId: teacher_id,
      date: date || new Date().toISOString().split('T')[0],
      periodOrTime: period_or_time,
      subject,
      yearLevel: year_level || 3,
      classGroup: class_group || '3C',
      rawTranscript: raw_transcript,
    })

    res.json(results)
  } catch (error) {
    console.error('Transcript processing error:', error)
    res.status(500).json({ error: 'Failed to process transcript', detail: error.message })
  }
})

// Approve and save processed results
router.post('/approve', async (req, res) => {
  try {
    const { teacher_id, date, period_or_time, subject, year_level, class_group, raw_transcript, results } = req.body

    if (!results || !teacher_id) {
      return res.status(400).json({ error: 'Missing required fields: results, teacher_id' })
    }

    const saved = await approveTranscriptResults({
      teacherId: teacher_id,
      date: date || new Date().toISOString().split('T')[0],
      periodOrTime: period_or_time,
      subject,
      yearLevel: year_level || 3,
      classGroup: class_group || '3C',
      rawTranscript: raw_transcript,
      results,
    })

    res.json(saved)
  } catch (error) {
    console.error('Transcript approval error:', error)
    res.status(500).json({ error: 'Failed to save results', detail: error.message })
  }
})

export default router
